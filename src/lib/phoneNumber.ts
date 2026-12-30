export const DEFAULT_CALLING_CODE = '+91';

export const normalizeCallingCode = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 3);
  return `+${digits}`;
};

export const getMaximumNationalNumberLength = (callingCode: string) => {
  const callingCodeDigits = callingCode.replace(/\D/g, '').length;
  return Math.max(0, Math.min(14, 15 - callingCodeDigits));
};

export const normalizeNationalNumber = (value: string, callingCode: string) => {
  const digits = value.replace(/\D/g, '');
  const callingCodeDigits = callingCode.replace(/\D/g, '');
  const hasInternationalPrefix = /^\s*(?:\+|00)/.test(value);
  const digitsWithoutInternationalPrefix = value.trim().startsWith('00') ? digits.slice(2) : digits;
  const hasMatchingCountryCode = digitsWithoutInternationalPrefix.startsWith(callingCodeDigits);
  const isFullIndianMobileNumber = callingCodeDigits === '91' && /^91[6-9]\d{9}$/.test(digits);
  const nationalDigits = (hasInternationalPrefix && hasMatchingCountryCode) || isFullIndianMobileNumber
    ? digitsWithoutInternationalPrefix.slice(callingCodeDigits.length)
    : digits;

  return nationalDigits.slice(0, getMaximumNationalNumberLength(callingCode));
};

export const isValidInternationalPhoneNumber = (callingCode: string, nationalNumber: string) => {
  const callingCodeDigits = callingCode.replace(/\D/g, '');
  const nationalNumberDigits = nationalNumber.replace(/\D/g, '');
  if (!/^[1-9]\d{0,2}$/.test(callingCodeDigits)) return false;
  if (callingCodeDigits === '91') return /^[6-9]\d{9}$/.test(nationalNumberDigits);
  return nationalNumberDigits.length >= 4
    && nationalNumberDigits.length <= 14
    && callingCodeDigits.length + nationalNumberDigits.length <= 15;
};

export const formatInternationalPhoneNumber = (callingCode: string, nationalNumber: string) =>
  `${callingCode}${nationalNumber.replace(/\D/g, '')}`;
