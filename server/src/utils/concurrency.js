/**
 * Prevents conflicts between changes made at the same time.
 * Both run in a transaction on the same parent document, so MongoDB retries one of them.
 */
import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';

/** Field that `hold` writes to. Never read. */
export const holdField = { holds: { type: Number, select: false } };

/** Runs `work(session)` as one transaction. It may run twice: keep uploads, emails and numbering outside. */
export const inTransaction = (work) =>
  mongoose.connection.withSession((session) => session.withTransaction(() => work(session)));

/** Returns the document and locks it until the transaction ends. */
export const hold = (Model, filter, session) =>
  Model.findOneAndUpdate(filter, { $inc: { holds: 1 } }, { session, timestamps: false, returnDocument: 'after' }).lean();

/** Refuses a save when the record changed after the form was opened. */
export function assertUnchanged(doc, openedVersion, noun) {
  if (!openedVersion || doc.updatedAt?.getTime() === openedVersion.getTime()) return;
  throw ApiError.conflict(`This ${noun} was changed in another tab or device after you opened it. Reload the page to see the latest version, then make your changes again.`);
}
