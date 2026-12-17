/**
 * Emails to customers, sent in the background over SMTP (Nodemailer).
 * An email is first saved in `email_logs`, then sent, so a slow or failing mail server never slows
 * down or fails a submission. Failed sends are retried with growing delays, then kept as "failed"
 * for the admin to send again.
 */
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { EMAIL } from '../constants/index.js';
import { renderEmail } from '../emails/layout.js';
import { templates } from '../emails/templates.js';
import { BusinessSetting } from '../models/BusinessSetting.js';
import { EmailLog } from '../models/EmailLog.js';
import { ApiError } from '../utils/ApiError.js';

const MIN = 60_000;
/** An email still "sending" after this long belongs to a server that stopped; it is picked up again. */
const SENDING_LEASE_MS = 5 * MIN;
const NOT_CONFIGURED = 'Email is not set up yet (SMTP_HOST and MAIL_FROM)';

let transport;
function getTransport() {
  const { host, port, user, pass } = env.mail;
  transport ??= nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(user && { auth: { user, pass } }),
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  });
  return transport;
}

/** Queues one email about a record, to its customer or to `to`. Does nothing without an address. Never throws. */
export async function queueEmail(template, record, { entity, to = record.customer?.email, ...context } = {}) {
  if (!to) return null;
  try {
    const business = await BusinessSetting.getSingleton();
    const content = templates[template](record, context);
    const { html, text } = renderEmail(business, content);
    const log = await EmailLog.create({
      to,
      subject: `${content.subject} - ${business.businessName}`,
      template,
      html,
      text,
      entity,
      entityId: record._id,
      reference: record.number ?? record.customerId,
      ...(!env.mail.enabled && { status: 'failed', lastError: NOT_CONFIGURED }),
    });
    if (env.mail.enabled) kick();
    else logger.warn('Email not sent: email is not set up', { reference: record.number ?? record.customerId });
    return log;
  } catch (err) {
    logger.error('Could not queue an email', { template, reference: record.number ?? record.customerId, error: err.message });
    return null;
  }
}

async function claimNext() {
  const now = new Date();
  return EmailLog.findOneAndUpdate(
    { status: { $in: ['queued', 'sending'] }, nextAttemptAt: { $lte: now } },
    { $set: { status: 'sending', nextAttemptAt: new Date(now.getTime() + SENDING_LEASE_MS) }, $inc: { attempts: 1 } },
    { sort: { nextAttemptAt: 1 }, returnDocument: 'after' },
  ).lean();
}

async function deliver(log) {
  try {
    const { email } = await BusinessSetting.getSingleton();
    const info = await getTransport().sendMail({
      from: env.mail.from,
      to: log.to,
      replyTo: env.mail.replyTo || email || undefined,
      subject: log.subject,
      html: log.html,
      text: log.text,
    });
    await EmailLog.updateOne({ _id: log._id }, { $set: { status: 'sent', sentAt: new Date(), messageId: info.messageId ?? '', lastError: '' } });
  } catch (err) {
    const permanent = err.responseCode >= 500 && err.responseCode < 600;
    const exhausted = permanent || log.attempts >= EMAIL.MAX_ATTEMPTS;
    const delay = EMAIL.RETRY_DELAYS_MIN[log.attempts - 1] ?? EMAIL.RETRY_DELAYS_MIN.at(-1);
    await EmailLog.updateOne(
      { _id: log._id },
      { $set: { status: exhausted ? 'failed' : 'queued', lastError: String(err.message).slice(0, 500), nextAttemptAt: new Date(Date.now() + delay * MIN) } },
    );
    logger.warn('Email could not be sent', { reference: log.reference, attempt: log.attempts, willRetry: !exhausted, error: err.message });
  }
}

let running = null;
let again = false;

/** Sends everything that is due. One run at a time per server. */
export function processQueue() {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      for (let log = await claimNext(); log; log = await claimNext()) await deliver(log);
    } while (again);
  })()
    .catch((err) => logger.error('Email queue stopped', { error: err.message }))
    .finally(() => {
      running = null;
    });
  return running;
}
const kick = () => setImmediate(processQueue);

let timer;
export function startEmailWorker() {
  if (!env.mail.enabled) {
    logger.warn(`${NOT_CONFIGURED}. Emails are recorded as failed and can be sent again from the admin panel.`);
    return;
  }
  processQueue();
  timer = setInterval(processQueue, EMAIL.WORKER_INTERVAL_MS);
  timer.unref();
}
export async function stopEmailWorker() {
  clearInterval(timer);
  await running;
  transport?.close();
  transport = undefined;
}

/** Admin "Send again" button. */
export async function resendEmail(id) {
  if (!env.mail.enabled) throw ApiError.unavailable(NOT_CONFIGURED);
  const log = await EmailLog.findOneAndUpdate(
    { _id: id, status: { $in: ['failed', 'sent'] } },
    { $set: { status: 'queued', attempts: 0, nextAttemptAt: new Date(), lastError: '' } },
    { returnDocument: 'after' },
  ).lean();
  if (!log) {
    if (await EmailLog.exists({ _id: id })) throw ApiError.conflict('This email is already being sent');
    throw ApiError.notFound('Email not found');
  }
  kick();
  return presentEmail(log);
}

export const presentEmail = ({ _id, to, subject, template, status, attempts, lastError, sentAt, createdAt }) => ({
  _id, to, subject, template, status, attempts, lastError, sentAt, createdAt,
});
/** Latest emails about one record, or about several. */
export const listEmails = async (entityId) =>
  (await EmailLog.find({ entityId: { $in: [entityId].flat() } }).sort({ createdAt: -1 }).limit(20).select('-html -text').lean()).map(presentEmail);
