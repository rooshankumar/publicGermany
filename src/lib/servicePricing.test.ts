import { describe, expect, it } from 'bun:test';
import {
  SERVICE_ADVANCE_AMOUNT,
  formatServiceAdvance,
  resolveServiceAdvanceAmount,
} from './servicePricing';

describe('service package advances', () => {
  it('defaults Pay After packages to ₹5,000 when no advance is configured', () => {
    expect(SERVICE_ADVANCE_AMOUNT).toBe(5000);
    expect(resolveServiceAdvanceAmount('pay-after-admission', null)).toBe(5000);
    expect(resolveServiceAdvanceAmount('pay-after-visa', undefined)).toBe(5000);
  });

  it('does not apply an advance to Standard packages', () => {
    expect(resolveServiceAdvanceAmount('standard-admission', 5000)).toBeNull();
    expect(resolveServiceAdvanceAmount('standard-visa', null)).toBeNull();
  });

  it('formats the requested advance as ₹5,000 to begin', () => {
    expect(formatServiceAdvance(SERVICE_ADVANCE_AMOUNT)).toBe('₹5,000 to begin');
  });
});