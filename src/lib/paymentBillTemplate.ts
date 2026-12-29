/**
 * Payment Bill HTML Template Generator
 * Generates professional payment bills in HTML format
 */

export interface PaymentBillData {
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  billNumber: string;
  billDate: string;
  contractReference: string;
  paymentMethod: string;
  lastPaymentDate: string;
  serviceName: string;
  serviceDescription: string;
  serviceAmount: number;
  totalAmount: number;
  amountReceived: number;
  amountPending: number;
  paymentStatus: 'pending' | 'received' | 'cancelled' | 'partial';
  payments?: Array<{
    sequence: number;
    date: string;
    amount: number;
    note: string;
  }>;
  currency?: string;
}

const escapeHtml = (value: string): string => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export function generatePaymentBillHTML(data: PaymentBillData): string {
  const {
    studentName,
    studentEmail,
    studentPhone,
    billNumber,
    billDate,
    contractReference,
    paymentMethod,
    serviceName,
    serviceDescription,
    serviceAmount,
    totalAmount,
    amountReceived,
    amountPending,
    paymentStatus,
    currency = 'INR'
  } = data;

  const paid = paymentStatus === 'received';
  const statusLabel = paid
    ? 'PAID'
    : paymentStatus === 'partial'
      ? 'PARTIALLY PAID'
      : paymentStatus.toUpperCase();
  const statusColors: Record<PaymentBillData['paymentStatus'], { background: string; color: string }> = {
    pending: { background: '#fff7ed', color: '#c2410c' },
    received: { background: '#dcfce7', color: '#166534' },
    partial: { background: '#fff7ed', color: '#c2410c' },
    cancelled: { background: '#fee2e2', color: '#b91c1c' }
  };
  const statusColor = statusColors[paymentStatus];
  const formatCurrency = (amount: number): string => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Public Germany - Payment Receipt</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  @page { size: A4; margin: 0; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #ffffff;
    color: #111827;
    font: 11px/1.45 Arial, Helvetica, sans-serif;
  }
  .page {
    position: relative;
    width: 210mm;
    height: 297mm;
    padding: 15mm;
    background: #ffffff;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 18px;
    border-bottom: 2px solid #f97316;
  }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand img { width: 48px; height: 48px; object-fit: contain; }
  h1 { margin: 0; font-size: 23px; line-height: 1.2; color: #111827; }
  .brand-name { margin-top: 4px; color: #6b7280; font-size: 11px; }
  .header-info {
    display: grid;
    grid-template-columns: auto auto;
    gap: 7px 22px;
    text-align: right;
  }
  .meta-label, .party-label {
    display: block;
    margin-bottom: 2px;
    color: #6b7280;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
  }
  .meta-value { font-size: 11px; font-weight: 700; }
  .status {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    background: ${statusColor.background};
    color: ${statusColor.color};
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .04em;
  }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin: 24px 0; }
  .party { min-height: 68px; }
  .party:last-child { text-align: right; }
  .party-label { margin-bottom: 7px; color: #f97316; }
  .party-name { margin-bottom: 3px; font-size: 13px; font-weight: 700; }
  .muted { color: #6b7280; }
  a { color: #c2410c; text-decoration: none; }
  .table-title { margin: 24px 0 8px; font-size: 13px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th {
    padding: 9px 8px;
    border-bottom: 1px solid #d1d5db;
    color: #6b7280;
    font-size: 9px;
    letter-spacing: .06em;
    text-align: left;
    text-transform: uppercase;
  }
  td { padding: 12px 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  .service { width: 27%; font-weight: 700; }
  .description { width: 37%; }
  .method { width: 17%; }
  .amount { width: 19%; text-align: right; white-space: nowrap; }
  .summary {
    width: 260px;
    margin: 20px 0 0 auto;
  }
  .summary-row {
    display: flex;
    justify-content: space-between;
    padding: 7px 0;
    border-bottom: 1px solid #e5e7eb;
  }
  .summary-row.balance { color: #c2410c; font-weight: 700; border-bottom: 2px solid #f97316; }
  .signature {
    position: absolute;
    right: 15mm;
    bottom: 43mm;
    width: 190px;
    text-align: center;
  }
  .signature-name { padding-top: 5px; border-top: 1px solid #9ca3af; font-weight: 700; }
  .footer {
    position: absolute;
    right: 15mm;
    bottom: 15mm;
    left: 15mm;
    padding-top: 10px;
    border-top: 1px solid #e5e7eb;
    color: #6b7280;
    font-size: 9px;
    text-align: center;
  }
</style>
</head>
<body>
<main class="page">
  <header class="header">
    <div class="brand">
      <img src="/logo.png" alt="Public Germany shield">
      <div>
        <h1>Payment Receipt</h1>
        <div class="brand-name">Public Germany</div>
      </div>
    </div>
    <div class="header-info">
      <div><span class="meta-label">Bill Number</span><span class="meta-value">${escapeHtml(billNumber)}</span></div>
      <div><span class="meta-label">Date</span><span class="meta-value">${escapeHtml(billDate)}</span></div>
      <div><span class="meta-label">Reference</span><span class="meta-value">${escapeHtml(contractReference)}</span></div>
      <div><span class="status">${statusLabel}</span></div>
    </div>
  </header>

  <section class="parties">
    <div class="party">
      <span class="party-label">Billed To</span>
      <div class="party-name">${escapeHtml(studentName)}</div>
      <div class="muted">${escapeHtml(studentEmail)}</div>
      ${studentPhone ? `<div class="muted">${escapeHtml(studentPhone)}</div>` : ''}
    </div>
    <div class="party">
      <span class="party-label">Issued By</span>
      <div class="party-name">Public Germany</div>
      <div><a href="mailto:publicgermany@outlook.com">publicgermany@outlook.com</a></div>
      <div><a href="https://publicgermany.vercel.app">publicgermany.vercel.app</a></div>
    </div>
  </section>

  <div class="table-title">Service &amp; Payment</div>
  <table>
    <thead><tr>
      <th class="service">Service</th>
      <th class="description">Description</th>
      <th class="method">Payment Method</th>
      <th class="amount">Amount (${escapeHtml(currency)})</th>
    </tr></thead>
    <tbody><tr>
      <td class="service">${escapeHtml(serviceName)}</td>
      <td class="description">${escapeHtml(serviceDescription)}</td>
      <td class="method">${escapeHtml(paymentMethod)}</td>
      <td class="amount">${formatCurrency(serviceAmount)}</td>
    </tr></tbody>
  </table>

  <section class="summary">
    <div class="summary-row"><span>Total Amount</span><strong>${formatCurrency(totalAmount)}</strong></div>
    <div class="summary-row"><span>Amount Received</span><strong>${formatCurrency(amountReceived)}</strong></div>
    <div class="summary-row balance"><span>Balance Due</span><strong>${formatCurrency(amountPending)}</strong></div>
  </section>

  <div class="signature">
    <div class="signature-name">Public Germany</div>
    <div class="muted">Authorized Signatory</div>
  </div>
  <footer class="footer">
    This is a computer-generated receipt for services rendered by ROSHN GLOBAL (Public Germany); no signature is required.
    No tax invoice is issued unless specifically mentioned.<br>
    Full <a href="https://publicgermany.vercel.app/terms">Terms &amp; Conditions</a>
  </footer>
</main>
</body>
</html>`;
}

/**
 * Generate a simplified email version (non-printable)
 */
export function generatePaymentBillEmailHTML(data: PaymentBillData): string {
  const {
    studentName,
    billNumber,
    billDate,
    contractReference,
    serviceName,
    serviceDescription,
    totalAmount,
    amountReceived,
    amountPending,
    paymentStatus,
    payments = [],
    currency = 'INR'
  } = data;

  const statusEmojis: Record<string, string> = {
    pending: '⏳',
    received: '✅',
    partial: '📊',
    cancelled: '❌'
  };

  const statusEmoji = statusEmojis[paymentStatus] || '📋';

  const paymentHistoryHTML = payments.length > 0
    ? `<br/><strong>Payment History:</strong><br/>` +
      payments.map((p) => `• Payment ${p.sequence}: ${currency} ${p.amount.toLocaleString()} on ${p.date} (${p.note})`).join('<br/>')
    : '';

  const content = [
    `<strong>${statusEmoji} ${paymentStatus.toUpperCase()} - Bill #${billNumber}</strong><br/><br/>`,
    `<strong>Bill Date:</strong> ${billDate}<br/>`,
    `<strong>Reference:</strong> ${contractReference}<br/><br/>`,
    `<strong>Service:</strong> ${serviceName}<br/>`,
    serviceDescription ? `${serviceDescription}<br/><br/>` : '<br/>',
    `<strong>Total Amount:</strong> ${currency} ${totalAmount.toLocaleString()}<br/>`,
    `<strong>Amount Received:</strong> ${currency} ${amountReceived.toLocaleString()}<br/>`,
    `<strong>Amount Pending:</strong> ${currency} ${amountPending.toLocaleString()}`,
    paymentHistoryHTML
  ].join('');

  const APP_URL = 'https://publicgermany.vercel.app';
  const greeting = `Hi ${studentName},`;
  const signOff = 'Best regards,<br>publicGermany Team';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>publicGermany</title>
</head>
<body style="margin:0; padding:0; background:#ffffff; font-family:Arial, Helvetica, sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td style="padding:0;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="background:#000000; height:3px;"></td><td style="background:#DD0000; height:3px;"></td><td style="background:#FFCE00; height:3px;"></td>
  </tr></table></td></tr>
  <tr><td style="padding:12px 16px; font-size:14px; line-height:1.6; color:#000000;">
    ${greeting}<br><br>${content}<br><br>${signOff}
  </td></tr>
  <tr><td style="padding:10px 16px; text-align:center; font-size:12px; color:#374151;"><em>
    Refer your friends and get <strong>₹1,000 instant cashback</strong> once they enroll.
  </em></td></tr>
  <tr><td style="padding:8px 16px; text-align:center; font-size:12px; color:#111827;">
    <a href="${APP_URL}" style="font-weight:bold; color:#111827; text-decoration:none;">publicGermany</a>
  </td></tr>
  <tr><td style="padding:0;"><table width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="background:#000000; height:3px;"></td><td style="background:#DD0000; height:3px;"></td><td style="background:#FFCE00; height:3px;"></td>
  </tr></table></td></tr>
</table>
</body>
</html>`;
}
