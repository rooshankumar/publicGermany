import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { generateContractHTML } from './contractGenerator';

describe('Version 2 service agreement', () => {
  it('uses the canonical identity, package fees, and withdrawal terms without legacy claims', () => {
    const html = generateContractHTML({
      studentName: 'Test Student',
      studentEmail: 'student@example.com',
      servicePackage: 'Pay After Admission',
      serviceFee: '₹60,000',
    });

    assert.ok(html.includes('ROSHN GLOBAL'));
    assert.ok(html.includes('UDYAM-BR-26-0260208'));
    assert.ok(html.includes('₹5,000 at onboarding + ₹55,000 within 7 days'));
    assert.ok(html.includes('50% of the total fee'));
    assert.ok(html.includes('approximately 8 programmes'));
    assert.ok(!html.includes('Independent Freelancer'));
    assert.ok(!html.includes('50+ Students'));
    assert.ok(!html.includes('48 hours'));
    assert.ok(!html.includes('10% off'));
    assert.equal(html.match(/class="page"/g)?.length, 3);
  });
});
