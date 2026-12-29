import { format } from "date-fns";

export interface ContractData {
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  intake?: string;
  intendedMasterCourse?: string;
  bachelorUniversity?: string;
  servicePackage: string;
  serviceDescription?: string;
  serviceFee: string;
  paymentStructure?: string;
  startDate?: string;
  expectedEndDate?: string;
  contractReference?: string;
  contractDate?: string;
  status?: string;
}

const escapeHtml = (value: string): string => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export function generateContractReference(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `PG-${year}-${random}`;
}

export function generateContractHTML(data: ContractData): string {
  const contractDate = data.contractDate || format(new Date(), "MMMM d, yyyy");
  const contractRef = data.contractReference || generateContractReference();
  const serviceDescription = data.serviceDescription || 'As discussed';
  const paymentStructure = data.paymentStructure || 'As agreed';
  const cleanFee = data.serviceFee.replace(/₹/g, '').trim();
  const status = data.status || 'Awaiting signature';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Public Germany - Service Agreement</title>
<style>
  * { box-sizing: border-box; }
  @page { size: A4; margin: 0; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  body {
    margin: 0;
    background: #ffffff;
    color: #111827;
    font: 10px/1.4 Arial, Helvetica, sans-serif;
  }
  .page {
    position: relative;
    width: 210mm;
    height: 297mm;
    padding: 12mm 14mm 13mm;
    background: #ffffff;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 14px;
    border-bottom: 2px solid #f97316;
  }
  .brand { display: flex; align-items: center; gap: 11px; }
  .brand img { width: 46px; height: 46px; object-fit: contain; }
  h1 { margin: 0; font-size: 21px; line-height: 1.2; }
  .brand-name { margin-top: 4px; color: #6b7280; font-size: 10px; }
  .header-info { display: grid; grid-template-columns: auto auto; gap: 6px 18px; text-align: right; }
  .meta-label, .party-label, .section-title {
    display: block;
    color: #6b7280;
    font-size: 8px;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
  }
  .meta-value { font-size: 10px; font-weight: 700; }
  .status {
    display: inline-block;
    padding: 4px 9px;
    border-radius: 999px;
    background: #fff7ed;
    color: #c2410c;
    font-size: 9px;
    font-weight: 700;
  }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin: 17px 0; }
  .party-label { margin-bottom: 5px; color: #f97316; }
  .party-name { margin-bottom: 3px; font-size: 11px; font-weight: 700; }
  .muted { color: #6b7280; }
  .section-title {
    margin: 14px 0 7px;
    padding-bottom: 5px;
    border-bottom: 1px solid #e5e7eb;
    color: #111827;
    font-size: 10px;
  }
  .declaration { margin: 0 0 10px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th {
    padding: 7px;
    border-bottom: 1px solid #d1d5db;
    color: #6b7280;
    font-size: 8px;
    letter-spacing: .05em;
    text-align: left;
    text-transform: uppercase;
  }
  td { padding: 9px 7px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  .package { width: 25%; font-weight: 700; }
  .scope { width: 53%; }
  .fee { width: 22%; color: #c2410c; font-weight: 700; text-align: right; white-space: nowrap; }
  .terms { margin: 0; padding: 0 0 0 15px; }
  .terms li { margin: 0 0 5px; padding-left: 1px; }
  .terms li::marker { color: #f97316; }
  .terms strong { color: #111827; }
  a { color: #c2410c; text-decoration: none; }
  .terms-link { margin: 8px 0 0; color: #4b5563; font-size: 9px; }
  .signatures {
    position: absolute;
    right: 14mm;
    bottom: 20mm;
    left: 14mm;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 45px;
  }
  .signature-line { height: 31px; border-bottom: 1px solid #9ca3af; }
  .signature-label { margin-top: 6px; font-size: 9px; font-weight: 700; }
  .signature-caption { margin-top: 2px; color: #6b7280; font-size: 8px; }
  .footer {
    position: absolute;
    right: 14mm;
    bottom: 10mm;
    left: 14mm;
    padding-top: 6px;
    border-top: 1px solid #e5e7eb;
    color: #6b7280;
    font-size: 8px;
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
        <h1>Service Agreement</h1>
        <div class="brand-name">Public Germany</div>
      </div>
    </div>
    <div class="header-info">
      <div><span class="meta-label">Contract Reference</span><span class="meta-value">${escapeHtml(contractRef)}</span></div>
      <div><span class="meta-label">Date</span><span class="meta-value">${escapeHtml(contractDate)}</span></div>
      <div></div>
      <div><span class="status">${escapeHtml(status)}</span></div>
    </div>
  </header>

  <section class="parties">
    <div>
      <span class="party-label">Client</span>
      <div class="party-name">${escapeHtml(data.studentName)}</div>
      <div>${escapeHtml(data.studentEmail)}</div>
      ${data.studentPhone ? `<div class="muted">${escapeHtml(data.studentPhone)}</div>` : ''}
    </div>
    <div>
      <span class="party-label">Service Provider</span>
      <div class="party-name">Public Germany · ROSHN GLOBAL</div>
      <div>publicgermany@outlook.com</div>
      <div>publicgermany.vercel.app</div>
      <div class="muted">Patna, Bihar, India 800003 · Udyam UDYAM-BR-26-0260208 · NIC 85500</div>
    </div>
  </section>

  <p class="declaration">The Client confirms the information provided to Public Germany is true, accurate, and complete.</p>

  <h2 class="section-title">Scope &amp; Fee</h2>
  <table>
    <thead><tr>
      <th class="package">Selected Package</th>
      <th class="scope">Scope of Services</th>
      <th class="fee">Total Fee</th>
    </tr></thead>
    <tbody><tr>
      <td class="package">${escapeHtml(data.servicePackage)}</td>
      <td class="scope">${escapeHtml(serviceDescription)}<br><span class="muted">Payment terms: ${escapeHtml(paymentStructure)}</span></td>
      <td class="fee">₹${escapeHtml(cleanFee)}</td>
    </tr></tbody>
  </table>

  <h2 class="section-title">Key Terms Summary</h2>
  <ul class="terms">
    <li><strong>Onboarding:</strong> Work begins when the Client submits educational and/or language documents and document organization or profile evaluation commences.</li>
    <li><strong>Scope:</strong> Admission shortlisting is typically approximately 8 programmes and is distinct from application submission; additional applications or post-submission changes may incur charges.</li>
    <li><strong>Fees &amp; withdrawal:</strong> The agreed payment milestones are shown above. After onboarding, 50% of the total fee for the selected admission or visa service becomes payable, subject to applicable law. For Pay After Visa, if the visa is refused despite complete service delivery, the advance is retained for work performed and the outcome balance is not charged, subject to applicable law.</li>
    <li><strong>Third-party costs:</strong> University, uni-assist, APS, exams, blocked account, insurance, visa/CSP/VFS, courier, notarization, and postage costs are separate and paid by the Client.</li>
    <li><strong>Documents &amp; outcomes:</strong> The Client keeps ownership and direct account access, and reviews prepared documents before submission. Public Germany does not guarantee admission, APS/CSP approval, visa, scholarship, or accommodation.</li>
    <li><strong>Refunds, liability &amp; law:</strong> Refunds follow the published policy. To the extent permitted by law, liability is limited to the service fee paid; Indian law applies, subject to applicable law.</li>
  </ul>
  <p class="terms-link">For full Terms &amp; Conditions, visit <a href="https://publicgermany.vercel.app/terms">publicgermany.vercel.app/terms</a>.</p>

  <section class="signatures">
    <div>
      <div class="signature-line"></div>
      <div class="signature-label">Client Signature</div>
      <div class="signature-caption">${escapeHtml(data.studentName)} · Date: ____________________</div>
    </div>
    <div>
      <div class="signature-line"></div>
      <div class="signature-label">Public Germany Authorized Signatory</div>
      <div class="signature-caption">ROSHN GLOBAL · Date: ____________________</div>
    </div>
  </section>
  <footer class="footer">This agreement records the selected services and fee between the Client and ROSHN GLOBAL (Public Germany), subject to applicable law.</footer>
</main>
</body>
</html>`;
}

export function validateContractData(data: Partial<ContractData>) {
  if (!data.servicePackage?.trim() || !data.serviceFee?.trim()) {
    return { valid: false, error: "Please enter service package and fee to generate contract." };
  }
  return { valid: true };
}

export async function downloadContractPDF(html: string, filename: string): Promise<void> {
  try {
    let html2canvas: typeof import('html2canvas')['default'];
    let jsPDF: typeof import('jspdf')['jsPDF'];
    try {
      html2canvas = (await import('html2canvas')).default;
      jsPDF = (await import('jspdf')).jsPDF;
    } catch (impErr) {
      console.error('Dynamic import failed for html2canvas/jsPDF:', impErr);
      throw new Error('PDF libraries failed to load. Module MIME error or network issue may be causing this.');
    }

    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'absolute';
    container.style.left = '0';
    container.style.top = '-10000px';
    container.style.width = '210mm';
    container.style.margin = '0';
    container.style.padding = '0';
    container.style.backgroundColor = '#fff';
    document.body.appendChild(container);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const images = container.querySelectorAll<HTMLImageElement>('img');
      const imagePromises = Array.from(images).map(img => new Promise<void>(resolve => {
        if (img.complete) return resolve();
        const timeout = setTimeout(resolve, 5000);
        img.onload = () => { clearTimeout(timeout); resolve(); };
        img.onerror = () => { clearTimeout(timeout); resolve(); };
      }));
      await Promise.all(imagePromises);
      await new Promise(resolve => setTimeout(resolve, 500));

      const pages = container.querySelectorAll('.page');
      if (pages.length === 0) throw new Error('No pages found in contract');

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i] as HTMLElement;
        const canvas = await html2canvas(page, {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true,
          allowTaint: true,
          logging: false,
          windowHeight: page.scrollHeight,
          windowWidth: page.scrollWidth
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        if (!imgData || (!imgData.startsWith('data:image/jpeg') && !imgData.startsWith('data:image/png'))) {
          throw new Error('Canvas image data is invalid or not an image.');
        }
        if (i > 0) pdf.addPage();
        const imgWidth = 210;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      }
      pdf.save(filename);
    } finally {
      if (document.body.contains(container)) document.body.removeChild(container);
    }
  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error(`PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateContractPDFBlob(html: string): Promise<Blob> {
  try {
    let html2canvas: typeof import('html2canvas')['default'];
    let jsPDF: typeof import('jspdf')['jsPDF'];
    try {
      html2canvas = (await import('html2canvas')).default;
      jsPDF = (await import('jspdf')).jsPDF;
    } catch (impErr) {
      console.error('Dynamic import failed for html2canvas/jsPDF:', impErr);
      throw new Error('PDF libraries failed to load. Module MIME error or network issue may be causing this.');
    }

    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'absolute';
    container.style.left = '0';
    container.style.top = '-10000px';
    container.style.width = '210mm';
    container.style.margin = '0';
    container.style.padding = '0';
    container.style.backgroundColor = '#fff';
    document.body.appendChild(container);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const images = container.querySelectorAll<HTMLImageElement>('img');
      const imagePromises = Array.from(images).map(img => new Promise<void>(resolve => {
        if (img.complete) return resolve();
        const timeout = setTimeout(resolve, 5000);
        img.onload = () => { clearTimeout(timeout); resolve(); };
        img.onerror = () => { clearTimeout(timeout); resolve(); };
      }));
      await Promise.all(imagePromises);
      await new Promise(resolve => setTimeout(resolve, 500));

      const pages = container.querySelectorAll('.page');
      if (pages.length === 0) throw new Error('No pages found in contract');

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i] as HTMLElement;
        const canvas = await html2canvas(page, {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true,
          allowTaint: true,
          logging: false,
          windowHeight: page.scrollHeight,
          windowWidth: page.scrollWidth
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        if (!imgData || (!imgData.startsWith('data:image/jpeg') && !imgData.startsWith('data:image/png'))) {
          throw new Error('Canvas image data is invalid or not an image.');
        }
        if (i > 0) pdf.addPage();
        const imgWidth = 210;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      }
      return pdf.output('blob');
    } finally {
      if (document.body.contains(container)) document.body.removeChild(container);
    }
  } catch (error) {
    console.error('generateContractPDFBlob error:', error);
    throw error;
  }
}
