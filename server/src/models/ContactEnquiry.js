import mongoose from 'mongoose';
import { INBOX } from '../constants/index.js';
import { addInboxIndexes, inboxFields } from './shared.js';

/** Contact Us submissions. The same message is sent by the visitor on WhatsApp. */
const contactEnquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    mobile: { type: String, required: true, trim: true, maxlength: 15 },
    subject: { type: String, trim: true, maxlength: 200, default: '' },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    ...inboxFields(INBOX.enquiries.statuses),
  },
  { timestamps: true, versionKey: false, collection: 'contact_enquiries' },
);

addInboxIndexes(contactEnquirySchema);

export const ContactEnquiry = mongoose.model('ContactEnquiry', contactEnquirySchema);
