import { Link } from 'react-router';
import { z } from 'zod';
import { useFormOptions } from '../../hooks/queries.js';
import { dateInput } from '../../utils/date.js';
import { choice, optional, required } from '../../utils/validation.js';
import { DateField } from '../forms/DateField.jsx';
import { Field } from '../forms/Field.jsx';
import { SectionTitle } from '../forms/RequestPage.jsx';
import { UploadBox } from '../forms/UploadBox.jsx';

export const productShape = {
  product: choice('Select a product model'),
  serialNumber: required('Serial number', 80),
  purchaseDate: choice('Date of purchase is required').refine((v) => v <= dateInput(), 'Date of purchase cannot be in the future'),
  dealerName: optional('Dealer / seller name', 160),
  invoice: z.array(z.any()).min(1, 'Please attach your purchase invoice'),
  consent: z.literal(true, { error: 'Please accept the warranty terms and privacy policy' }),
};
/** True once every required field in `keys` has a value: the submit button waits for it. */
export const filled = (values, keys) =>
  keys.every((key) => {
    const v = values[key];
    return Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : Boolean(v);
  });
export const PRODUCT_REQUIRED = ['product', 'serialNumber', 'purchaseDate', 'invoice', 'consent'];
export const PRODUCT_EMPTY ={ product: '', serialNumber: '', purchaseDate: '', dealerName: '', invoice: [], consent: false };

/** Product fields of the registration form. */
export function ProductFields({ form, sending, onReading }) {
  const { data: options } = useFormOptions();
  const { register, setValue, watch, formState: { errors, isSubmitted } } = form;
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });
  const models = options?.products;

  return (
    <>
      <SectionTitle>Product Details</SectionTitle>
      <Field
        label="Product Model"
        required
        as="select"
        options={models?.map((p) => ({ value: p._id, label: [p.modelNumber, p.name].filter(Boolean).join(' - ') }))}
        hint={models?.length === 0 ? 'No BlueAab model can be registered online right now. Please contact us.' : undefined}
        {...field('product')}
      />
      <Field label="Serial Number" required autoComplete="off" {...field('serialNumber')} />
      <DateField label="Date of Purchase" required control={form.control} name="purchaseDate" max={dateInput()} />
      <Field label="Dealer / Seller Name" {...field('dealerName')} />
      <UploadBox
        label="Purchase Invoice"
        required
        title="Upload Invoice"
        formats="PDF, JPG or PNG"
        accept="application/pdf,image/jpeg,image/png"
        value={watch('invoice')}
        onChange={(files) => setValue('invoice', files, { shouldValidate: isSubmitted })}
        onReading={onReading}
        error={errors.invoice?.message}
        disabled={sending}
      />
      <div className="form-check my-4">
        <input id="consent" type="checkbox" className={`form-check-input${errors.consent ? ' is-invalid' : ''}`} {...register('consent')} />
        <label htmlFor="consent" className="form-check-label">
          I confirm that the information provided is correct and agree to the applicable <Link to="/blueaab/warranty" target="_blank">Warranty Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank">Privacy Policy</Link>.
        </label>
        {errors.consent && <div className="invalid-feedback">{errors.consent.message}</div>}
      </div>
    </>
  );
}
