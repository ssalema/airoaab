/**
 * Customer emails, saved in `email_logs` and sent in the background.
 * Failed emails are retried, then kept as "failed" for the admin to send again.
 */
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { CUSTOMER_CODE, EMAIL } from '../constants/index.js';
import { renderEmail } from '../emails/layout.js';
import { AUTOMATIC, templates } from '../emails/templates.js';
import { countHit } from '../middlewares/rateLimitStore.js';
import { BusinessSetting } from '../models/BusinessSetting.js';
import { EmailLog } from '../models/EmailLog.js';
import { ApiError } from '../utils/ApiError.js';

const MIN = 60_000;
/** An email "sending" for longer than this is picked up again. */
const SENDING_LEASE_MS = 5 * MIN;
const NOT_CONFIGURED = 'Email is not set up yet (SMTP_HOST and MAIL_FROM)';
const OVER_LIMIT = 'Not sent: this address already received too many automatic emails today';

let transport;
function getTransport() {
  const { host, port, user, pass } = env.mail;
  transport ??= nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    // Always use an encrypted connection.
    requireTLS: port !== 465,
    ...(user && { auth: { user, pass } }),
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  });
  return transport;
}

/** Subject and content of one email, for sending and preview. */
export function compose(business, template, record, context = {}) {
  const content = templates[template](record, context);
  return { subject: `${content.subject} - ${business.businessName}`, ...renderEmail(business, content) };
}

/** Limits automatic emails per address, since anyone can type any address. */
const overDailyLimit = async (template, to) =>
  AUTOMATIC.has(template) && (await countHit('email-to', crypto.createHash('sha256').update(to).digest('hex'), 24 * 60 * MIN)) > EMAIL.MAX_PER_RECIPIENT_DAY;

/**
 * Sends an OTP right away. It is not queued and not kept in `email_logs`,
 * because the OTP must not be readable there and the customer is waiting.
 */
export async function sendCustomerCode(customer, code) {
  if (!env.mail.enabled) {
    if (!env.isDevelopment) throw ApiError.unavailable('We cannot send an OTP right now. Please contact us.');
    logger.warn(`Email is not set up. OTP for local testing: ${code}`);
    return;
  }
  try {
    const business = await BusinessSetting.getSingleton();
    await getTransport().sendMail({
      from: env.mail.from,
      to: customer.email,
      replyTo: env.mail.replyTo || business.email || undefined,
      ...compose(business, 'customerCode', { customer }, { code, minutes: CUSTOMER_CODE.TTL_MS / MIN }),
    });
  } catch (err) {
    logger.error('OTP could not be sent', { error: err.message });
    throw new ApiError(502, 'The OTP could not be sent. Please try again in a minute, or contact us.');
  }
}

/** Queues an email to the customer, or to `to`. Never throws. */
export async function queueEmail(template, record, { entity, to = record.customer?.email, replyTo = '', ...context } = {}) {
  if (!to) return null;
  try {
    const business = await BusinessSetting.getSingleton();
    const { subject, html, text } = compose(business, template, record, context);
    const problem = !env.mail.enabled ? NOT_CONFIGURED : (await overDailyLimit(template, to)) ? OVER_LIMIT : '';
    const log = await EmailLog.create({
      to,
      replyTo,
      subject,
      template,
      html,
      text,
      entity,
      entityId: record._id,
      reference: record.number || record.customerId || '',
      ...(problem && { status: 'failed', lastError: problem }),
    });
    if (problem) logger.warn('Email not sent', { reference: record.number ?? record.customerId, reason: problem });
    else kick();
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
      replyTo: log.replyTo || env.mail.replyTo || email || undefined,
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

/** Sends all due emails, one run at a time. */
function processQueue() {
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

/** "Send again" button. */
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

const presentEmail = ({ _id, to, subject, template, status, attempts, lastError, sentAt, createdAt }) => ({
  _id, to, subject, template, status, attempts, lastError, sentAt, createdAt,
});
/** Emails to employees, not to the customer. */
export const STAFF_TEMPLATES = ['employeeAssignment'];

/** Latest emails about one or more records: to the customer, or with `staff`, to employees. */
export const listEmails = async (entityId, { staff = false } = {}) =>
  (
    await EmailLog.find({ entityId: { $in: [entityId].flat() }, template: staff ? { $in: STAFF_TEMPLATES } : { $nin: STAFF_TEMPLATES } })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-html -text')
      .lean()
  ).map(presentEmail);
