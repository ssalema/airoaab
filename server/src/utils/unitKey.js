/** Letters and digits only: "ab-12 / 3" becomes "AB123". */
const compactCode = (value = '') => value.toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Identifies one unit by its model and serial number. */
export const unitKeyOf = ({ modelNumber, serialNumber }) =>
  `${compactCode(modelNumber) || modelNumber.toUpperCase()}|${compactCode(serialNumber) || serialNumber.toUpperCase()}`;
