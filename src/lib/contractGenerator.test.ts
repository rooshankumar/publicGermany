import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { generateContractHTML } from './contractGenerator';

describe('Service agreement', () => {
  it('renders the modern one-page agreement with core terms and full terms link', () => {
    const html = generateContractHTML({
      studentName: 'Test Student',
      studentEmail: 'student@example.com',
      servicePackage: 'Pay After Admission',
      serviceFee: '₹60,000',
      contractDate: 'January 2, 2026',
    });

    assert.ok(html.includes('ROSHN GLOBAL'));
    assert.ok(html.includes('UDYAM-BR-26-0260208'));
    assert.ok(html.includes('50% of the total fee'));
    assert.ok(html.includes('approximately 8 programmes'));
    assert.ok(html.includes('Service Agreement'));
    assert.ok(html.includes('January 2, 2026'));
    assert.ok(html.includes('For full Terms &amp; Conditions'));
    assert.ok(html.includes('Client Signature'));
    assert.ok(html.includes('Public Germany Authorized Signatory'));
    assert.equal(html.match(/class="page"/g)?.length, 1);
  });
});
