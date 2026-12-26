import { useEffect, useId, useRef, useState } from 'react';
import { contactNumber, required } from '../../utils/validation.js';
import { Field } from '../forms/Field.jsx';
import { PhoneField } from '../forms/PhoneField.jsx';
import { SectionTitle } from '../forms/RequestPage.jsx';

export const installationShape = {
  installationAddress: required('Installation address', 500, 10),
  installationContactNumber: contactNumber,
};
export const INSTALLATION_REQUIRED = ['installationAddress', 'installationContactNumber'];
export const INSTALLATION_EMPTY = { installationAddress: '', installationContactNumber: '' };

/**
 * Where this product is installed. Saved with the product, apart from the customer's billing address.
 * `canCopy`: false for an older customer without any address to copy.
 */
export function InstallationFields({ form, billingAddress, canCopy = true, sending }) {
  const id = useId();
  const { register, getValues, setValue, formState: { errors, isSubmitted } } = form;
  // Ticked again after a reload, which keeps only the text.
  const [same, setSame] = useState(() => Boolean(billingAddress) && getValues('installationAddress') === billingAddress);
  // Typed before the box was ticked, and back once it is not.
  const typed = useRef('');
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });

  // Follows the billing address while the box is ticked.
  useEffect(() => {
    if (same) setValue('installationAddress', billingAddress, { shouldValidate: isSubmitted });
  }, [same, billingAddress, isSubmitted, setValue]);

  const toggle = (e) => {
    const { checked } = e.target;
    if (checked) typed.current = getValues('installationAddress');
    else setValue('installationAddress', typed.current, { shouldValidate: isSubmitted });
    setSame(checked);
  };

  return (
    <>
      <SectionTitle>Installation Details</SectionTitle>
      <Field
        label="Installation Address"
        required
        as="textarea"
        rows={3}
        autoComplete="off"
        readOnly={same}
        hint="This address is used for installation and service purposes."
        aside={canCopy && (
          <div className="form-check">
            <input id={id} type="checkbox" className="form-check-input" checked={same} onChange={toggle} disabled={sending} />
            <label htmlFor={id} className="form-check-label">Same as Billing Address</label>
          </div>
        )}
        {...field('installationAddress')}
      />
      <PhoneField label="Installation Contact Number" required autoComplete="off" hint="The person available at the installation location." {...field('installationContactNumber')} />
    </>
  );
}
