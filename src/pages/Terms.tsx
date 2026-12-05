import React from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Terms: React.FC = () => (
  <div className="min-h-screen bg-background text-foreground">
    <main className="max-w-3xl mx-auto px-6 py-12">
      <Button asChild variant="ghost" size="sm" className="mb-6 gap-2">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </Button>

      <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
      <p className="text-muted-foreground mb-8">Updated: December 2026 (Version 2)</p>

      <p className="mb-6">
        Public Germany (`publicgermany`) is operated by <strong>ROSHN GLOBAL</strong>, a sole proprietorship and Micro Enterprise
        registered under the Ministry of Micro, Small and Medium Enterprises, Government of India. Its Udyam Registration Number is
        <strong> UDYAM-BR-26-0260208</strong>; the stated industry classification is NIC 85500 — Educational support services
        (Major Activity: Services). The stated incorporation date is 01/09/2025 and Udyam registration/classification date is
        20/11/2026. The registered location is Patna, Bihar, India 800003. By accessing or using the
        <a className="text-primary hover:underline ml-1" href="https://publicgermany.vercel.app" target="_blank" rel="noreferrer">
          publicgermany website
        </a>
        , you agree to these Terms.
      </p>

      <h2 className="text-2xl font-semibold mt-10 mb-3">1. Operator and Eligibility</h2>
      <ul className="list-disc pl-6 space-y-3">
        <li>You must be at least 18 years old, or have verifiable consent from a parent or legal guardian.</li>
        <li>Use the Service lawfully and do not abuse, interfere with, or disrupt the platform or its users.</li>
        <li>You are responsible for keeping your account credentials confidential and for activity under your account.</li>
        <li>Report suspected unauthorized account access promptly to <a className="text-primary hover:underline" href="mailto:publicgermany@outlook.com">publicgermany@outlook.com</a>.</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-10 mb-3">2. Services, Scope, and Digital Delivery</h2>
      <p className="mb-4">
        Public Germany provides free checklists, guidance resources, document tracking, CV and grade tools, and related platform features.
        Paid services include four admission/visa packages and nine à-la-carte services listed on our <Link to="/services" className="text-primary hover:underline">Services page</Link>.
        Services are delivered digitally through the student portal, email, and/or scheduled video sessions, as applicable. Package-specific
        deliverables are described on the Services page and in the agreement or written confirmation for the selected service.
      </p>
      <ul className="list-disc pl-6 space-y-3">
        <li>
          Admission packages typically include a shortlist of approximately 8 programmes. Shortlisting is distinct from application submission.
          Additional applications or preference changes after submission may incur additional service and third-party charges.
        </li>
        <li>
          End-to-end timelines from evaluation to visa are typically estimated at 4–8 months. This is an estimate, not a guaranteed completion
          period; university, APS, CSP, VFS, visa, and other third-party processing times are outside our control.
        </li>
        <li>Students review and approve prepared application documents before submission and retain direct access to their own university portals and email accounts.</li>
        <li>We may modify or discontinue platform features. Any service-specific scope or timing not stated here will be provided during the request or purchase process.</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-10 mb-3">3. Fees, Onboarding, and Payment Milestones</h2>
      <p className="mb-4">
        <strong>Onboarding / Work Begins</strong> when you submit educational and/or language documents through the Public Germany portal and
        document organization or profile evaluation commences.
      </p>
      <ul className="list-disc pl-6 space-y-3">
        <li><strong>Standard Admission:</strong> ₹35,000 is due in full before the admission application process begins.</li>
        <li><strong>Pay After Admission:</strong> ₹5,000 is due at onboarding. The remaining ₹55,000 is due within 7 days after the first university admission offer is received from any shortlisted or applied programme.</li>
        <li><strong>Standard Visa Application:</strong> ₹20,000 is due in full before the visa process begins.</li>
        <li>
          <strong>Pay After Visa:</strong> ₹5,000 is due at onboarding. The remaining ₹20,000 is due within 7 days after the student visa is
          granted. If the visa is refused despite complete service delivery, the ₹5,000 advance is retained for work performed and the ₹20,000
          outcome balance is not charged, subject to applicable law.
        </li>
        <li>
          <strong>Post-onboarding withdrawal:</strong> If you decide to withdraw after onboarding, 50% of the total fee for the selected
          admission or visa service becomes payable, irrespective of whether you selected the Standard (Path A) or Pay After (Path B) payment
          option. Refund treatment and any balance due are described in the <Link to="/refund-policy" className="text-primary hover:underline">Refund and Cancellation Policy</Link>.
        </li>
        <li>
          University and uni-assist application fees, APS, dMAT, TestAS, language examinations, blocked-account deposits/setup, health insurance,
          visa/CSP/VFS fees, courier, notarization, and postage are third-party expenses and are not included in service fees. Students bear these
          costs. Optional INR-to-EUR application-fee coordination may be available; payment evidence and confirmation are shared.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold mt-10 mb-3">4. User Content and Account Lifecycle</h2>
      <p className="mb-4">
        You retain ownership of documents, profile information, and other content you submit. You grant ROSHN GLOBAL a limited, non-exclusive
        permission to store, process, review, and prepare those materials only as needed to provide the services you request and operate the
        platform.
      </p>
      <p className="mb-4">
        You may request account or personal-data deletion by emailing <a className="text-primary hover:underline" href="mailto:publicgermany@outlook.com">publicgermany@outlook.com</a>.
        We may retain records required for statutory accounting, legal compliance, service administration, or dispute resolution.
      </p>
      <p className="mb-4">
        Site content, branding, and software remain protected. You may not copy, reproduce, or distribute our materials without permission.
        We may suspend or terminate accounts that violate these Terms or misuse the Service; users may stop using the Service at any time.
      </p>

      <h2 className="text-2xl font-semibold mt-10 mb-3">5. Outcomes, Disclaimers, and Liability</h2>
      <p className="mb-4">
        Public Germany provides guidance and application-management support. We do not guarantee university admission, APS certificate issuance,
        CSP approval, visa issuance, scholarships, or accommodation/dormitory allocation. Shortlist rankings are assessments based on available
        information and published requirements, not assurances of an outcome. You remain responsible for the accuracy and timely provision of
        your information and for decisions made by universities and government authorities.
      </p>
      <p className="mb-4">
        To the extent permitted by applicable law, ROSHN GLOBAL’s liability arising from a purchased service is limited to the service fee paid
        for that service. Nothing in these Terms excludes rights or remedies that cannot legally be excluded.
      </p>

      <h2 className="text-2xl font-semibold mt-10 mb-3">6. Governing Law and Changes</h2>
      <p className="mb-4">
        These Terms are governed by the laws of India. Subject to applicable law, courts located in Patna, Bihar, India shall have jurisdiction
        over disputes arising from these Terms or the Service. We may update these Terms by posting a revised version with an updated effective
        date.
      </p>

      <h2 className="text-2xl font-semibold mt-10 mb-3">Contact</h2>
      <p className="mb-4">
        ROSHN GLOBAL · Udyam Registration Number UDYAM-BR-26-0260208 · Patna, Bihar, India 800003 · NIC 85500
      </p>
      <p className="mb-4">
        Email: <a className="text-primary hover:underline" href="mailto:publicgermany@outlook.com">publicgermany@outlook.com</a> ·
        Telegram: <a className="text-primary hover:underline ml-1" href="https://t.me/publicgermany" target="_blank" rel="noreferrer">publicgermany</a>
      </p>
      <p>
        Read our <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link> and{' '}
        <Link to="/refund-policy" className="text-primary hover:underline">Refund and Cancellation Policy</Link>.
      </p>
    </main>
  </div>
);

export default Terms;
