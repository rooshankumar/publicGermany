import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const RefundPolicy: React.FC = () => (
  <div className="min-h-screen bg-background text-foreground">
    <div className="german-stripe w-full" />
    <main className="max-w-3xl mx-auto px-5 sm:px-6 py-8 sm:py-12">
      <Button asChild variant="ghost" size="sm" className="mb-6 gap-2">
        <Link to="/"><ArrowLeft className="h-4 w-4" />Back to home</Link>
      </Button>

      <h1 className="text-3xl font-bold">Refund and Cancellation Policy</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Effective Date: December 2026 (Version 2)</p>

      <p className="mb-6">
        Public Germany (`publicgermany`) is operated by <strong>ROSHN GLOBAL</strong>, a sole proprietorship and Micro Enterprise registered
        under the Ministry of Micro, Small and Medium Enterprises, Government of India. Udyam Registration Number:
        <strong> UDYAM-BR-26-0260208</strong>; NIC 85500 — Educational support services (Major Activity: Services). Stated incorporation
        date: 01/09/2025; Udyam registration/classification date: 20/11/2026. Registered location: Patna, Bihar, India 800003.
        This policy applies to paid educational support services purchased through our website.
      </p>

      <h2 className="text-xl font-semibold mt-8 mb-3">1. Cancellation request process</h2>
      <p className="mb-6">
        Email <a className="text-primary hover:underline" href="mailto:publicgermany@outlook.com">publicgermany@outlook.com</a> with your
        full name, purchased service or package, and payment/order reference. We will confirm the outcome by email.
      </p>

      <h2 className="text-xl font-semibold mt-8 mb-3">2. Pre-onboarding cancellation</h2>
      <p className="mb-6">
        A written cancellation request received before onboarding begins is eligible for a full refund. Onboarding begins when you submit
        educational and/or language documents through the Public Germany portal and document organization or profile evaluation commences.
        Eligible refunds are processed to the original payment method within 5–7 business days. Your bank or payment provider may take
        additional time to post the funds.
      </p>

      <h2 className="text-xl font-semibold mt-8 mb-3">3. Post-onboarding withdrawal — 50% rule</h2>
      <p className="mb-4">
        If you decide to withdraw after onboarding, 50% of the total fee for the selected admission or visa service is payable, regardless
        of whether you selected the Standard (Path A) or Pay After (Path B) payment option. This is subject to applicable law.
      </p>
      <ul className="list-disc pl-6 space-y-3 mb-6">
        <li>
          <strong>Path A — Standard:</strong> If you withdraw after onboarding, 50% of the service's total fee is retained/payable. Any amount
          already paid above that 50% may be refunded within 5–7 business days, unless the full service has already been delivered.
        </li>
        <li>
          <strong>Path B — Pay After Admission:</strong> The ₹5,000 advance is non-refundable once onboarding starts. On withdrawal, an
          additional amount may be due so that the total payable reaches 50% of the ₹60,000 package fee (₹30,000 total).
        </li>
        <li>
          <strong>Path B — Pay After Visa:</strong> The ₹5,000 advance is non-refundable once onboarding starts. On withdrawal, an
          additional amount may be due so that the total payable reaches 50% of the ₹25,000 package fee (₹12,500 total).
        </li>
        <li>
          For Pay After Visa, if the visa is refused despite complete service delivery, the ₹5,000 advance is retained for work performed and
          the ₹20,000 outcome balance is not charged. This visa-refusal outcome rule is separate from a student's voluntary withdrawal.
        </li>
      </ul>

      <h2 className="text-xl font-semibold mt-8 mb-3">4. Individual services</h2>
      <p className="mb-6">
        Individual services priced from ₹1,000 to ₹5,000 are non-refundable once customized drafting, evaluation, or consultation for that
        service has commenced, subject to applicable law. Eligible cancellations before the applicable work begins are handled under the
        pre-onboarding rule above.
      </p>

      <h2 className="text-xl font-semibold mt-8 mb-3">5. Third-party pass-through fees</h2>
      <p className="mb-6">
        University and uni-assist application fees, APS, dMAT, TestAS, language examinations, visa/CSP/VFS fees, blocked-account charges,
        insurance, courier, notarization, and postage are external costs, not Public Germany service fees. Once paid to an external university,
        authority, or provider, these amounts are not refundable by Public Germany. Any refund request for such a payment must be directed to
        the relevant external provider, subject to its rules.
      </p>

      <h2 className="text-xl font-semibold mt-8 mb-3">6. Operator non-delivery</h2>
      <p className="mb-6">
        If ROSHN GLOBAL is unable to deliver a purchased service due to internal inability, contact us at{' '}
        <a className="text-primary hover:underline" href="mailto:publicgermany@outlook.com">publicgermany@outlook.com</a> for review and
        an appropriate pro-rata or full refund. Approved refunds are processed to the original payment method within 5–7 business days; bank
        or payment-provider posting times may vary.
      </p>

      <p className="mb-6">
        ROSHN GLOBAL · Udyam Registration Number UDYAM-BR-26-0260208 · Patna, Bihar, India 800003 · NIC 85500
      </p>
      <p className="mb-6">
        Your Partner for German Public Universities · <a className="text-primary hover:underline" href="https://publicgermany.vercel.app">publicgermany.vercel.app</a> ·{' '}
        <a className="text-primary hover:underline" href="https://t.me/publicgermany" target="_blank" rel="noreferrer">Telegram</a>
      </p>
      <p className="mb-6">
        See also our <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link> and{' '}
        <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
      </p>
    </main>
  </div>
);

export default RefundPolicy;
