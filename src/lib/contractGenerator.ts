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
}

// Generate Contract Reference
export function generateContractReference(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `PG-${year}-${random}`;
}

// Main Contract HTML Generator - Uses exact user template
export function generateContractHTML(data: ContractData): string {
  const contractDate = format(new Date(), "MMMM d, yyyy");
  const contractRef = data.contractReference || generateContractReference();
  const studentPhone = data.studentPhone || '';
  const intake = data.intake || '';
  const intendedMasterCourse = data.intendedMasterCourse || '';
  const bachelorUniversity = data.bachelorUniversity || '';
  const serviceDescription = data.serviceDescription || 'As discussed';
  const paymentStructure = data.paymentStructure || 'As agreed';
  // Clean the fee - remove existing ₹ symbol if present
  const cleanFee = data.serviceFee.replace(/₹/g, '').trim();

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>publicgermany - Freelancing Service Agreement</title>

<style>
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    width: 100%;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 12px;
    color: #222;
    background: #fff;
  }

  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 15mm;
    margin: 0;
    background: #fff;
    position: relative;
    page-break-after: always;
  }

  .page:last-child {
    page-break-after: avoid;
  }

  .watermark {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-45deg);
    opacity: 0.05;
    width: 500px;
    pointer-events: none;
    z-index: 0;
  }

  .watermark img {
    width: 100%;
    opacity: 0.05;
  }

  .header {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;
    position: relative;
    z-index: 10;
  }

  .header img {
    width: 90px;
    height: auto;
    margin-bottom: 10px;
    display: block;
    margin-left: auto;
    margin-right: auto;
  }

  .title {
    font-size: 24px;
    font-weight: bold;
    color: #1e3a8a;
    margin: 5px 0;
  }

  .subtitle {
    font-size: 14px;
    color: #666;
    margin: 5px 0 0 0;
  }

  .section-title {
    font-size: 14px;
    font-weight: bold;
    color: #1e3a8a;
    border-bottom: 2px solid #1e3a8a;
    padding-bottom: 5px;
    margin-top: 15px;
    margin-bottom: 10px;
  }

  .info-row {
    display: flex;
    margin: 8px 0;
    position: relative;
    z-index: 10;
  }

  .label {
    width: 150px;
    font-weight: 600;
    color: #374151;
    flex-shrink: 0;
  }

  .value {
    flex: 1;
    word-break: break-word;
  }

  .highlight {
    background: #fef3c7;
    padding: 2px 6px;
    border-radius: 3px;
    font-weight: 500;
    display: inline-block;
    max-width: 100%;
    white-space: normal;
    word-break: break-word;
  }

  .generated-date {
    position: absolute;
    top: 15mm;
    right: 15mm;
    font-size: 11px;
    color: #6b7280;
    z-index: 11;
  }

  .success-box {
    background: #d1fae5;
    border-left: 4px solid #10b981;
    padding: 12px;
    margin: 15px 0;
    border-radius: 4px;
    position: relative;
    z-index: 10;
  }

  .signature-box {
    text-align: center;
    margin-top: 30px;
    position: relative;
    z-index: 10;
  }

  .signature-line {
    width: 250px;
    height: 1px;
    border-bottom: 1px solid #000;
    margin: 20px auto 5px;
  }

  .packages-table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
    position: relative;
    z-index: 10;
  }

  .packages-table th {
    background: #1e3a8a;
    color: white;
    padding: 10px;
    text-align: left;
    font-weight: bold;
    font-size: 11px;
  }

  .packages-table td {
    padding: 8px;
    border-bottom: 1px solid #e5e7eb;
    font-size: 11px;
  }

  .packages-table tr:nth-child(even) td {
    background: #f9fafb;
  }

  .price {
    font-weight: bold;
    text-align: right;
    color: #059669;
  }

  .terms-list {
    position: relative;
    z-index: 10;
  }

  .terms-list p {
    margin: 8px 0;
    padding-left: 18px;
    position: relative;
    font-size: 11px;
  }

  .terms-list p::before {
    content: "•";
    position: absolute;
    left: 0;
    color: #1e3a8a;
    font-weight: bold;
  }

  .qr-section {
    border: 2px solid #e2e8f0;
    border-radius: 6px;
    padding: 15px;
    text-align: center;
    margin-top: 20px;
    background: #f8fafc;
    position: relative;
    z-index: 10;
  }

  .qr-section img {
    width: 120px;
    height: auto;
    margin: 10px auto;
    border: 2px solid #1e3a8a;
    border-radius: 4px;
  }

  .page-number {
    position: absolute;
    bottom: 15mm;
    right: 15mm;
    font-weight: bold;
    color: #1e3a8a;
    font-size: 11px;
  }

  p {
    margin: 8px 0;
    line-height: 1.5;
  }

  strong {
    font-weight: 600;
  }

  br {
    display: block;
    content: "";
    margin: 2px 0;
  }
</style>
</head>

<body>

<!-- PAGE 1 -->
<div class="page">
  <div class="generated-date">Generated on: ${contractDate}</div>
  <img class="watermark" src="https://rzbnrlfujjxyrypbafdp.supabase.co/storage/v1/object/public/avatars/logo.png" crossorigin="anonymous">

  <div class="header">
    <img src="https://rzbnrlfujjxyrypbafdp.supabase.co/storage/v1/object/public/avatars/logo.png" crossorigin="anonymous">
    <div class="title">publicgermany</div>
    <div class="subtitle">Service Agreement — Version 2</div>
  </div>

  <div class="section-title">Client Declaration</div>

  <p style="font-size: 13px;">
    I, <span class="highlight">${data.studentName}</span>,
    hereby declare that all information provided to publicgermany is true, accurate and complete.
  </p>

  <div class="section-title">Contract Details</div>

  <div class="info-row"><div class="label">Contract Date:</div><div class="value"><span class="highlight">${contractDate}</span></div></div>
  <div class="info-row"><div class="label">Contract Reference:</div><div class="value"><span class="highlight">${contractRef}</span></div></div>

  <div class="section-title">Parties</div>

  <div class="info-row">
    <div class="label">Client (Student):</div>
    <div class="value"><strong>${data.studentName}</strong><br>${data.studentEmail}${studentPhone ? ` | ${studentPhone}` : ''}</div>
  </div>

  <div class="info-row">
    <div class="label">Service Provider:</div>
    <div class="value"><strong>ROSHN GLOBAL</strong> (Public Germany / publicgermany)<br>
      Sole Proprietorship / Micro Enterprise under the Ministry of MSME, Government of India · Udyam UDYAM-BR-26-0260208 · NIC 85500<br>
      Incorporated 01/09/2025 · Udyam registered/classified 20/11/2026<br>
      Patna, Bihar, India 800003 · publicgermany@outlook.com
    </div>
  </div>

  <div class="section-title">Service Specifications</div>

  <div class="info-row"><div class="label">Package Selected:</div><div class="value"><strong>${data.servicePackage}</strong></div></div>
  <div class="info-row"><div class="label">Description:</div><div class="value">${serviceDescription}</div></div>
  <div class="info-row"><div class="label">Total Fee:</div><div class="value"><span class="highlight">₹${cleanFee}</span></div></div>
  <div class="info-row"><div class="label">Payment Terms:</div><div class="value">${paymentStructure}</div></div>

  <div class="success-box">
    <strong>Service Confirmation: </strong>
    The Client engages ROSHN GLOBAL, operating as Public Germany, for the service specified in this agreement.
  </div>

  <!-- SIGNATURE (Physical Required) -->
  <div class="signature-box">
    <div style="margin-bottom: 10px;">Client Acknowledgment & Acceptance</div>
    <div class="signature-line"></div>
    Physical Signature Required<br>
    <span>Date: ______________________</span>
  </div>

  <div class="section-title" style="margin-top:35px;">Agreement</div>
  <p style="text-align:center; margin-top:18px; font-size:11px; color:#6b7280;">
    This agreement records the selected service and payment structure between the Client and ROSHN GLOBAL, subject to applicable law.
  </p>

  <div class="page-number">Page 1 of 3</div>
</div>

<!-- PAGE 2 -->
<div class="page">
  <img class="watermark" src="https://rzbnrlfujjxyrypbafdp.supabase.co/storage/v1/object/public/avatars/logo.png" crossorigin="anonymous">

  <div class="header">
    <div class="title">publicgermany</div>
    <div class="subtitle">Service Packages & Terms</div>
  </div>

  <div class="section-title">Service Packages</div>

  <table class="packages-table">
    <thead>
      <tr>
        <th>Service Package</th>
        <th>Key Deliverables</th>
        <th style="text-align:right;">Price</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Standard Admission</td><td>Admission support; full payment before the application process</td><td class="price">₹35,000</td></tr>
      <tr><td>Pay After Admission</td><td>₹5,000 at onboarding + ₹55,000 within 7 days of first admission offer</td><td class="price">₹60,000</td></tr>
      <tr><td>Standard Visa Application</td><td>Visa application support; full payment before the visa process</td><td class="price">₹20,000</td></tr>
      <tr><td>Pay After Visa</td><td>₹5,000 at onboarding + ₹20,000 within 7 days of visa grant</td><td class="price">₹25,000</td></tr>
      <tr><td>General Profile Evaluation</td><td>Academic profile evaluation and actionable feedback</td><td class="price">₹1,000</td></tr>
      <tr><td>APS Help</td><td>Help preparing and submitting an APS application</td><td class="price">₹2,000</td></tr>
      <tr><td>SOP (University Application)</td><td>Tailored SOP for the target programme</td><td class="price">₹2,500</td></tr>
      <tr><td>Document Review &amp; Verification</td><td>Review and verification of application documents</td><td class="price">₹2,500</td></tr>
      <tr><td>CV / Europass CV Preparation</td><td>Professionally formatted CV for submissions</td><td class="price">₹3,000</td></tr>
      <tr><td>LOR Preparation</td><td>Guided drafting of Letters of Recommendation</td><td class="price">₹3,000</td></tr>
      <tr><td>SOP (Visa Application)</td><td>Visa-specific Statement of Purpose</td><td class="price">₹4,000</td></tr>
      <tr><td>University Shortlisting</td><td>Curated shortlist of approximately 8 programmes</td><td class="price">₹5,000</td></tr>
      <tr><td>VFS Appointment Booking</td><td>Booking and confirmation of VFS appointment</td><td class="price">₹5,000</td></tr>
    </tbody>
  </table>

  <div style="text-align:center; margin-top:20px; font-size:11px; color:#6b7280;">
    Your Partner for German Public Universities · ROSHN GLOBAL · Udyam UDYAM-BR-26-0260208 · NIC 85500 · Patna, Bihar, India 800003
  </div>

  <div class="page-number">Page 2 of 3</div>
</div>

<!-- PAGE 3 -->
<div class="page">
  <img class="watermark" src="https://rzbnrlfujjxyrypbafdp.supabase.co/storage/v1/object/public/avatars/logo.png" crossorigin="anonymous">

  <div class="header">
    <div class="title">publicgermany</div>
    <div class="subtitle">Service Delivery &amp; Key Terms</div>
  </div>

  <div class="section-title">Key Terms &amp; Conditions</div>
  <div class="terms-list">
    <p><strong>Onboarding:</strong> Work begins when educational and/or language documents are submitted through the Public Germany portal and document organization or profile evaluation commences.</p>
    <p><strong>Admission scope:</strong> Typically approximately 8 shortlisted programmes. Shortlisting is different from application submission; additional applications or post-submission changes may incur charges.</p>
    <p><strong>Withdrawal:</strong> After onboarding, 50% of the total fee for the selected admission or visa service is payable, irrespective of Standard or Pay After payment path, subject to applicable law.</p>
    <p><strong>Pay After Visa refusal:</strong> If the visa is refused despite complete service delivery, the ₹5,000 advance is retained for work performed and the ₹20,000 outcome balance is not charged, subject to applicable law.</p>
    <p><strong>Third-party costs:</strong> University/uni-assist, APS, dMAT, TestAS, language-exam, blocked-account, insurance, visa/CSP/VFS, courier, notarization, and postage charges are separate and paid by the student.</p>
    <p><strong>Documents and accounts:</strong> The Client retains ownership of submitted documents and direct access to their university portals and email. Prepared documents are shared for review before submission.</p>
    <p><strong>No guarantees:</strong> ROSHN GLOBAL provides guidance and application management, but does not guarantee admission, APS/CSP approval, visa issuance, scholarships, or accommodation.</p>
    <p><strong>Refunds:</strong> Cancellations and refunds are governed by the Refund and Cancellation Policy available on the publicgermany website.</p>
    <p><strong>Liability:</strong> To the extent permitted by applicable law, liability arising from a purchased service is limited to the service fee paid for that service.</p>
    <p><strong>Governing law:</strong> Laws of India; subject to applicable law, courts located in Patna, Bihar, India.</p>
  </div>

  <div class="qr-section">
    <p><strong>Public Germany — Your Partner for German Public Universities</strong></p>
    <img src="https://rzbnrlfujjxyrypbafdp.supabase.co/storage/v1/object/public/avatars/frame.png" crossorigin="anonymous">
    <br>
    <strong>publicgermany.vercel.app</strong>
  </div>

  <div style="text-align:center; margin-top:20px; font-size:11px; color:#6b7280;">
    ROSHN GLOBAL · Udyam UDYAM-BR-26-0260208 · NIC 85500 · Patna, Bihar, India 800003
  </div>

  <div class="page-number">Page 3 of 3</div>
</div>

</body>
</html>`;
}

// Validate essential fields
export function validateContractData(data: Partial<ContractData>) {
  if (!data.servicePackage?.trim() || !data.serviceFee?.trim()) {
    return { valid: false, error: "Please enter service package and fee to generate contract." };
  }
  return { valid: true };
}

// Download contract as PDF using html2canvas and jsPDF
export async function downloadContractPDF(html: string, filename: string): Promise<void> {
  try {
    console.log('Starting PDF generation:', filename);

    let html2canvas: any;
    let jsPDF: any;
    try {
      html2canvas = (await import('html2canvas')).default;
      jsPDF = (await import('jspdf')).jsPDF;
    } catch (impErr) {
      console.error('Dynamic import failed for html2canvas/jsPDF:', impErr);
      throw new Error('PDF libraries failed to load. Module MIME error or network issue may be causing this.');
    }

    // Create container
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
    console.log('Container added to DOM');

    // Wait for DOM to settle
    await new Promise(r => setTimeout(r, 1000));

    // Wait for images to load
    const images = container.querySelectorAll('img');
    console.log('Found images:', images.length);

    const imagePromises = Array.from(images).map((img: any, idx: number) => {
      return new Promise<void>(resolve => {
        if (img.complete) {
          console.log(`Image ${idx} already loaded`);
          resolve();
        } else {
          const timeout = setTimeout(() => {
            console.warn(`Image ${idx} timeout`);
            resolve();
          }, 5000);

          const onLoad = () => {
            clearTimeout(timeout);
            console.log(`Image ${idx} loaded`);
            resolve();
          };

          const onError = () => {
            clearTimeout(timeout);
            console.warn(`Image ${idx} failed to load`);
            resolve();
          };

          img.onload = onLoad;
          img.onerror = onError;
        }
      });
    });

    await Promise.all(imagePromises);
    console.log('All images processed');

    // Wait for final rendering
    await new Promise(r => setTimeout(r, 500));

    // Get all pages
    const pages = container.querySelectorAll('.page');
    console.log('Found pages:', pages.length);

    if (pages.length === 0) {
      throw new Error('No pages found in contract');
    }

    // Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    let firstPage = true;

    // Process each page
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i] as HTMLElement;
      console.log(`Processing page ${i + 1}`);

      try {
        // Convert page to canvas
        const canvas = await html2canvas(page, {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true,
          allowTaint: true,
          logging: false,
          windowHeight: page.scrollHeight,
          windowWidth: page.scrollWidth
        });

        // Calculate image dimensions
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        // Add page to PDF
        if (!firstPage) {
          pdf.addPage();
        }

        const imgData = canvas.toDataURL('image/jpeg', 0.95);

        // Validate image data URL prefix before adding
        if (!imgData || (!imgData.startsWith('data:image/jpeg') && !imgData.startsWith('data:image/png'))) {
          throw new Error('Canvas image data is invalid or not an image. This can happen if an asset returned HTML instead of an image.');
        }

        try {
          pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
        } catch (addImgErr) {
          console.error('jsPDF addImage error:', addImgErr);
          throw addImgErr;
        }

        console.log(`Page ${i + 1} added to PDF`);
        firstPage = false;

      } catch (pageError) {
        console.error(`Error processing page ${i + 1}:`, pageError);
      }
    }

    // Save PDF
    pdf.save(filename);
    console.log('PDF saved successfully');

    // Cleanup
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }

  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error(`PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Generate PDF blob (for upload to storage) - returns a Blob instead of saving locally
export async function generateContractPDFBlob(html: string): Promise<Blob> {
  try {
    console.log('Generating PDF blob');

    let html2canvas: any;
    let jsPDF: any;
    try {
      html2canvas = (await import('html2canvas')).default;
      jsPDF = (await import('jspdf')).jsPDF;
    } catch (impErr) {
      console.error('Dynamic import failed for html2canvas/jsPDF:', impErr);
      throw new Error('PDF libraries failed to load. Module MIME error or network issue may be causing this.');
    }

    // Create container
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

    // Wait for DOM to settle and images to load
    await new Promise(r => setTimeout(r, 1000));
    const images = container.querySelectorAll('img');
    const imagePromises = Array.from(images).map((img: any, idx: number) => {
      return new Promise<void>(resolve => {
        if (img.complete) return resolve();
        const timeout = setTimeout(() => resolve(), 5000);
        img.onload = () => { clearTimeout(timeout); resolve(); };
        img.onerror = () => { clearTimeout(timeout); resolve(); };
      });
    });
    await Promise.all(imagePromises);
    await new Promise(r => setTimeout(r, 500));

    const pages = container.querySelectorAll('.page');
    if (pages.length === 0) throw new Error('No pages found in contract');

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    let firstPage = true;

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

      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      if (!imgData || (!imgData.startsWith('data:image/jpeg') && !imgData.startsWith('data:image/png'))) {
        throw new Error('Canvas image data is invalid or not an image.');
      }

      if (!firstPage) pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      firstPage = false;
    }

    // Cleanup
    if (document.body.contains(container)) document.body.removeChild(container);

    const blob = pdf.output('blob');
    return blob;
  } catch (error) {
    console.error('generateContractPDFBlob error:', error);
    throw error;
  }
}
