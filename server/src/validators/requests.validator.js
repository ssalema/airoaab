import { z } from 'zod';
import { AVAILABILITY_SLOTS } from '../constants/index.js';
import { startOfAppDay } from '../utils/timezone.js';
import { calendarDate, contactNumber, objectId, optionalEmail, optionalString, requestId, requiredEmail, requiredString } from './common.js';

const DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS_AHEAD = 180;
const billingAddress = requiredString('Billing address', 500, 10);

/* BlueAab customers */
const customerId = z.string().trim().toUpperCase().min(1, 'Customer ID is required').max(40, 'Enter a valid Customer ID');
/** By Customer ID if sent, otherwise by contact number. */
export const customerLookupSchema = z.looseObject({}).transform((body, ctx) => {
  const [field, schema] = body.customerId === undefined ? ['contactNumber', contactNumber] : ['customerId', customerId];
  const parsed = schema.safeParse(body[field]);
  if (parsed.success) return { [field]: parsed.data };
  ctx.addIssue({ code: 'custom', path: [field], message: parsed.error.issues[0].message });
  return z.NEVER;
});
export const contactNumberCheckSchema = z.object({ contactNumber });
export const customerCodeSchema = z.object({
  challenge: z.string({ error: 'Please request a new OTP' }).regex(/^[\w-]{32}$/, 'Please request a new OTP'),
  code: z.string({ error: 'Enter the OTP' }).trim().regex(/^\d{6}$/, 'Enter the 6-digit OTP'),
});
export const registrationSchema = z.object({
  product: z.string({ error: 'Select a product model' }).min(1, 'Select a product model').pipe(objectId),
  serialNumber: requiredString('Serial number', 80).refine((v) => /[\p{L}\p{N}]/u.test(v), 'Enter a valid serial number'),
  purchaseDate: calendarDate('Date of purchase')
    .refine((d) => d <= new Date(), 'Date of purchase cannot be in the future')
    .refine((d) => d.getFullYear() >= 1990, 'Enter a valid date of purchase'),
  dealerName: optionalString('Dealer / seller name', 160),
  installationAddress: requiredString('Installation address', 500, 10),
  installationContactNumber: contactNumber,
  consent: z.literal(true, { error: 'Please accept the warranty terms and privacy policy' }),
  requestId,
});
/** The first product also needs the customer's details. */
export const newCustomerRegistrationSchema = registrationSchema.extend({
  name: requiredString('Company / individual name', 100, 2),
  contactNumber,
  email: requiredEmail,
  billingAddress,
});

const registration = z.string({ error: 'Select a registered product' }).min(1, 'Select a registered product').pipe(objectId);

export const installationSchema = z.object({
  registration,
  preferredDate: calendarDate('Preferred date')
    .refine((d) => d >= startOfAppDay(new Date()), 'Preferred date cannot be in the past')
    .refine((d) => d.getTime() <= Date.now() + MAX_DAYS_AHEAD * DAY, 'Choose a date within the next 6 months'),
  availability: z.enum(AVAILABILITY_SLOTS, { error: 'Select your availability' }),
  instructions: optionalString('Installation instructions', 1000),
  additionalDetails: optionalString('Additional remarks', 1000),
  requestId,
});

export const serviceSchema = z.object({
  registration,
  // Checked against the list in Settings when the ticket is saved.
  issueCategory: z.string({ error: 'Select the issue category' }).trim().min(1, 'Select the issue category').max(80, 'Select the issue category'),
  description: requiredString('Problem description', 2000, 10),
  additionalDetails: optionalString('Additional remarks', 1000),
  requestId,
});

export const updateSchema = z
  .object({
    email: optionalEmail,
    billingAddress: z.preprocess((v) => String(v ?? '').trim(), z.union([z.literal(''), billingAddress], { error: 'Billing address must be 10 to 500 characters' })),
    reason: optionalString('Reason', 500),
    requestId,
  })
  .refine((v) => v.email || v.billingAddress, { path: ['email'], message: 'Enter a new email address or billing address' });

export const enquirySchema = z.object({
  name: requiredString('Name', 100, 2),
  email: requiredEmail,
  contactNumber,
  subject: requiredString('Subject', 200),
  message: requiredString('Message', 3000),
  requestId,
});
