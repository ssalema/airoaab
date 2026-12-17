import { env } from '../config/env.js';
import { INBOX } from '../constants/index.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { CustomerUpdateRequest } from '../models/CustomerUpdateRequest.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { zonedMidnight } from '../utils/timezone.js';

const MODELS = { registrations: ProductRegistration, installations: InstallationRequest, services: ServiceRequest, enquiries: ContactEnquiry, updates: CustomerUpdateRequest };
const MONTHS = 6;

/** First day and "YYYY-MM" key of the last six months. */
function recentMonths(now = new Date()) {
  const [year, month] = new Intl.DateTimeFormat('en-CA', { timeZone: env.APP_TIMEZONE, year: 'numeric', month: '2-digit' }).format(now).split('-').map(Number);
  return Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(Date.UTC(year, month - MONTHS + i, 1));
    return { key: d.toISOString().slice(0, 7), from: zonedMidnight(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) };
  });
}

export async function getDashboard() {
  const months = recentMonths();
  const summarise = Promise.all(
    Object.entries(MODELS).map(async ([type, Model]) => {
      const [total, pending, monthly] = await Promise.all([
        // Fast count from the collection's metadata.
        Model.estimatedDocumentCount(),
        Model.countDocuments({ status: { $in: INBOX[type].open } }),
        Model.aggregate([
          { $match: { createdAt: { $gte: months[0].from } } },
          { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m', timezone: env.APP_TIMEZONE } }, count: { $sum: 1 } } },
        ]),
      ]);
      return { type, total, pending, monthly: new Map(monthly.map((m) => [m._id, m.count])) };
    }),
  );
  const latest = ActivityLog.find({ action: { $ne: 'auth.login' } }).select('-ip').sort({ createdAt: -1, _id: -1 }).limit(10).lean();
  const [summaries, activities] = await Promise.all([summarise, latest]);

  const pick = (field) => Object.fromEntries(summaries.map((s) => [s.type, s[field]]));
  const pending = pick('pending');
  return {
    totals: pick('total'),
    pending: { ...pending, total: Object.values(pending).reduce((a, b) => a + b, 0) },
    monthly: months.map(({ key }) => ({ month: key, ...Object.fromEntries(summaries.map((s) => [s.type, s.monthly.get(key) ?? 0])) })),
    activities,
  };
}
