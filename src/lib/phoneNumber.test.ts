import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatInternationalPhoneNumber,
  getMaximumNationalNumberLength,
  isValidInternationalPhoneNumber,
  normalizeCallingCode,
  normalizeNationalNumber,
} from './phoneNumber';

describe('international WhatsApp numbers', () => {
  it('normalizes and formats an editable calling code and national number', () => {
    const callingCode = normalizeCallingCode('+44');
    const nationalNumber = normalizeNationalNumber('20 7946 0958', callingCode);

    assert.equal(callingCode, '+44');
    assert.equal(nationalNumber, '2079460958');
    assert.equal(formatInternationalPhoneNumber(callingCode, nationalNumber), '+442079460958');
  });

  it('accepts a pasted full international number when its country code matches', () => {
    assert.equal(normalizeNationalNumber('+91 81056 44082', '+91'), '8105644082');
    assert.equal(normalizeNationalNumber('918105644082', '+91'), '8105644082');
    assert.equal(normalizeNationalNumber('+44 20 7946 0958', '+44'), '2079460958');
  });

  it('keeps Indian mobile validation strict while the default code is +91', () => {
    assert.equal(isValidInternationalPhoneNumber('+91', '9876543210'), true);
    assert.equal(isValidInternationalPhoneNumber('+91', '5876543210'), false);
    assert.equal(isValidInternationalPhoneNumber('+91', '987654321'), false);
  });

  it('enforces E.164 length and a 1-3 digit nonzero calling code', () => {
    const callingCode = normalizeCallingCode('+1234');
    assert.equal(callingCode, '+123');
    assert.equal(getMaximumNationalNumberLength('+1'), 14);
    assert.equal(isValidInternationalPhoneNumber('+1', '12345678901234'), true);
    assert.equal(isValidInternationalPhoneNumber('+12', '12345678901234'), false);
    assert.equal(isValidInternationalPhoneNumber('+0', '12345678'), false);
  });
});
