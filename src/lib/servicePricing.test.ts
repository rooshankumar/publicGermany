import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SERVICE_ADVANCE_AMOUNT,
  formatServiceAdvance,
  resolveServiceAdvanceAmount,
} from './servicePricing';

describe('service package advances', () => {
  it('uses the fixed ₹5,000 advance for Pay After packages', () => {
    assert.equal(SERVICE_ADVANCE_AMOUNT, 5000);
    assert.equal(resolveServiceAdvanceAmount('pay-after-admission'), 5000);
    assert.equal(resolveServiceAdvanceAmount('pay-after-visa'), 5000);
  });

  it('does not apply an advance to Standard packages', () => {
    assert.equal(resolveServiceAdvanceAmount('standard-admission'), null);
    assert.equal(resolveServiceAdvanceAmount('standard-visa'), null);
  });

  it('formats the requested advance as ₹5,000 to begin', () => {
    assert.equal(formatServiceAdvance(SERVICE_ADVANCE_AMOUNT), '₹5,000 to begin');
  });
});