/**
 * Billing address (one per customer) and installation address (one per registered product).
 * Older records have a single address, `address`, kept as it was. It stands in for whichever of the two is missing.
 */
export const billingAddressOf = (customer) => customer?.billingAddress || customer?.address || '';

/** Where a registered product is installed and serviced, and whom to call there. Never the billing address of a newer customer. */
export const installationPlaceOf = (registration, customer) => ({
  installationAddress: registration?.installationAddress || customer?.address || registration?.customer?.address || '',
  installationContactNumber: registration?.installationContactNumber || customer?.contactNumber || registration?.customer?.contactNumber || '',
});

/** Fields of a registration that `installationPlaceOf` reads. */
export const PLACE_FIELDS = 'installationAddress installationContactNumber customer.address customer.contactNumber';
