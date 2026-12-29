import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { generatePaymentBillHTML, type PaymentBillData } from './paymentBillTemplate';

const bill: PaymentBillData = {
  studentName: 'Test Student',
  studentEmail: 'student@example.com',
  studentPhone: '1234567890',
  billNumber: 'BILL-2026-ABCD1234',
  billDate: 'December 29, 2026',
  contractReference: 'REF-ABCD1234',
  paymentMethod: 'UPI',
  lastPaymentDate: 'December 29, 2026',
  serviceName: 'Admission Support',
  serviceDescription: 'University application support',
  serviceAmount: 60000,
  totalAmount: 60000,
  amountReceived: 60000,
  amountPending: 0,
  paymentStatus: 'received'
};

describe('Payment receipt', () => {
  it('renders the paid receipt details and terms link on a single page', () => {
    const html = generatePaymentBillHTML(bill);

    assert.ok(html.includes('Payment Receipt'));
    assert.ok(html.includes('BILL-2026-ABCD1234'));
    assert.ok(html.includes('REF-ABCD1234'));
    assert.ok(html.includes('class="status">PAID</span>'));
    assert.ok(html.includes('Payment Method'));
    assert.ok(html.includes('UPI'));
    assert.ok(html.includes('Balance Due'));
    assert.ok(html.includes('https://publicgermany.vercel.app/terms'));
    assert.equal(html.match(/class="page"/g)?.length, 1);
  });

  it('escapes user-supplied receipt text and does not label unpaid bills as paid', () => {
    const html = generatePaymentBillHTML({
      ...bill,
      studentName: '<script>alert(1)</script>',
      paymentStatus: 'partial',
      amountPending: 1000
    });

    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('PARTIALLY PAID'));
    assert.ok(!html.includes('class="status">PAID</span>'));
  });
});
