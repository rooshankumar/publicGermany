import { describe, expect, it } from 'bun:test';
import {
  SERVICE_ADVANCE_AMOUNT,
  formatServiceAdvance,
  resolveServiceAdvanceAmount,
} from './servicePricing';

describe('service package advances', () => {
  it('uses ₹5,000 when a package has no configured advance', () => {
    expect(SERVICE_ADVANCE_AMOUNT).toBe(5000);
    expect(resolveServiceAdvanceAmount(null)).toBe(5000);
    expect(resolveServiceAdvanceAmount(undefined)).toBe(5000);
  });

  it('formats the requested advance as ₹5,000 to begin', () => {
    expect(formatServiceAdvance(SERVICE_ADVANCE_AMOUNT)).toBe('₹5,000 to begin');
  });
});