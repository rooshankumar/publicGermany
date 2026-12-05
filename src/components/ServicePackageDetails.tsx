import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ServicePackageRow } from '@/hooks/useServiceData';

interface ServicePackageDetailsProps {
  pkg: ServicePackageRow;
}

const ServicePackageDetails: React.FC<ServicePackageDetailsProps> = ({ pkg }) => (
  <div className="space-y-4">
    <p className="text-sm leading-relaxed text-pg-label2">{pkg.fullDescription}</p>

    <section className="rounded-xl bg-pg-bg2 p-4">
      <h3 className="mb-2 text-sm font-semibold text-pg-label">Detailed service scope</h3>
      <ol className="list-decimal space-y-2 pl-5 text-[13px] leading-relaxed text-pg-label2">
        {pkg.detailedScope.map((item) => <li key={item}>{item}</li>)}
      </ol>
    </section>

    <div className="grid gap-3 sm:grid-cols-2">
      <section className="rounded-xl bg-pg-bg2 p-4">
        <h3 className="mb-2 text-sm font-semibold text-pg-label">Payment</h3>
        <p className="whitespace-pre-line text-[13px] leading-relaxed text-pg-label2">{pkg.paymentTerms}</p>
        <p className="mt-3 border-t border-pg-sep pt-3 text-[12px] leading-relaxed text-pg-label2">
          Withdrawal after onboarding is subject to the 50% post-onboarding rule in the{' '}
          <Link className="font-medium text-pg-accent underline" to="/refund-policy">Refund and Cancellation Policy</Link>.
        </p>
      </section>
      <section className="rounded-xl bg-pg-bg2 p-4">
        <h3 className="mb-2 text-sm font-semibold text-pg-label">Process</h3>
        <ol className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-pg-label2">
          {pkg.processSteps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
    </div>

    <section className="rounded-xl border border-pg-gold/20 bg-pg-gold/[0.04] p-4">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-pg-gold">
        <AlertCircle className="h-4 w-4" /> Third-party costs not included
      </h3>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {pkg.exclusions.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[12px] leading-relaxed text-pg-label2">
            <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pg-gold" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default ServicePackageDetails;
