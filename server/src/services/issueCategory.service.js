/** Issue categories offered on the service ticket form. */
import { ServiceRequest } from '../models/ServiceRequest.js';
import { ServiceSetting } from '../models/ServiceSetting.js';
import { assertUnchanged } from '../utils/concurrency.js';
import { logActivity } from './activity.service.js';

export const listIssueCategories = async () => [...(await ServiceSetting.getSingleton()).issueCategories];

export const isIssueCategory = async (name) => (await listIssueCategories()).includes(name);

/** The list, with how many tickets use each issue. */
export async function getIssueCategorySettings() {
  const [setting, counts] = await Promise.all([
    ServiceSetting.getSingleton(),
    ServiceRequest.aggregate([{ $group: { _id: '$issueCategory', tickets: { $sum: 1 } } }]),
  ]);
  const tickets = new Map(counts.map((c) => [c._id, c.tickets]));
  return {
    categories: setting.issueCategories.map((name) => ({ name, tickets: tickets.get(name) ?? 0 })),
    updatedAt: setting.updatedAt,
  };
}

/** Saves the list in the given order. Tickets keep the issue they were sent with. */
export async function updateIssueCategories({ categories, updatedAt }, actor) {
  const setting = await ServiceSetting.getSingleton();
  assertUnchanged(setting, updatedAt, 'list');
  // Matching updatedAt too, so a save made in between is not overwritten.
  const { matchedCount } = await ServiceSetting.updateOne({ _id: setting._id, updatedAt: setting.updatedAt }, { $set: { issueCategories: categories } });
  if (!matchedCount) assertUnchanged({}, setting.updatedAt, 'list');
  logActivity({ action: 'issueCategories.update', entity: 'settings', label: 'Issue categories', summary: 'Service issue categories updated', actor });
  return getIssueCategorySettings();
}
