/**
 * Hides personal details in reference-number lookups. Numbers run in sequence, so anyone could type
 * the next one: the owner still recognises their own record, a stranger learns nothing usable.
 */
export const maskName = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0] + '*'.repeat(Math.max(word.length - 1, 1)))
    .join(' ');

export const maskMobile = (mobile = '') => (mobile.length > 4 ? `${mobile.slice(0, 2)}${'*'.repeat(mobile.length - 4)}${mobile.slice(-2)}` : '****');

export function maskEmail(email = '') {
  const at = email.indexOf('@');
  return at > 0 ? `${email[0]}${'*'.repeat(Math.max(at - 1, 3))}${email.slice(at)}` : '';
}

export const maskAddress = (address = '') => (address ? `****${address.slice(-Math.min(12, Math.floor(address.length / 3)))}` : '');

export const maskSerial = (serial = '') => (serial.length > 4 ? `${'*'.repeat(serial.length - 4)}${serial.slice(-4)}` : '****');

export const maskCustomer = (c) => ({ name: maskName(c.name), mobile: maskMobile(c.mobile), email: maskEmail(c.email), address: maskAddress(c.address) });
export const maskProduct = (p) => ({ ...p, serialNumber: maskSerial(p.serialNumber) });
