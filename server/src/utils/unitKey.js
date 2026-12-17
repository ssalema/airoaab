/** Letters and digits only, upper case: "ab-12 / 3" and "AB123" are the same code. */
export const compactCode = (value = '') => value.toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Identifies one physical unit by its model and serial number, however they were typed. */
export const unitKeyOf = ({ modelNumber, serialNumber }) =>
  `${compactCode(modelNumber) || modelNumber.toUpperCase()}|${compactCode(serialNumber) || serialNumber.toUpperCase()}`;
