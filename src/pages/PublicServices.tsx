import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import PackagesShowcase from '@/components/PackagesShowcase';
import LandingFAQ from '@/components/LandingFAQ';
import { type ServicePackageRow } from '@/hooks/useServiceData';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { getWhatsAppUrl } from '@/lib/publicLinks';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';
import {
  INDIVIDUAL_SERVICES,
  PAY_AFTER_ADMISSION_PATH_A_RULE,
  PAY_AFTER_ADMISSION_ROLLOVER,
  STUDY_COST,
} from '@/lib/servicePricing';

const PublicServices: React.FC = () => {
  // Set SEO meta tags
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Services and Fees | Public Germany';

    const setMeta = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const desc =
      'Standard Admission ₹35,000; Pay After Admission ₹60,000 (₹5,000 advance); Standard Visa ₹20,000; Pay After Visa ₹25,000 (₹5,000 advance). Individual services from ₹1,000.';
    setMeta('description', desc);
    setMeta('og:title', 'Germany Study Abroad Service Packages - publicgermany', 'property');
    setMeta('og:description', desc, 'property');
    setMeta('og:type', 'website', 'property');

    // canonical
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}/services`);

    return () => {
      document.title = prevTitle;
    };
  }, []);

  const handleRequest = (pkg: ServicePackageRow) => {
    window.open(
      getWhatsAppUrl(`Hi, I want to request the ${pkg.title} service for Germany.`),
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Public header */}
      <PublicHeader />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <Button asChild variant="ghost" size="sm" className="gap-2 mb-2">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" /> Back to home
            </Link>
          </Button>
          <div className="text-center max-w-3xl mx-auto pt-2">
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
              Study in Germany - Service Packages
            </h1>
            <p className="text-muted-foreground md:text-lg">
              Your Partner for German Public Universities. Transparent pricing and personalized admission and visa support.
            </p>
            <p className="mt-3 text-sm text-pg-label2">
              Nobody can promise an admission or a visa. I plan it properly and do my best.
            </p>
          </div>

          <PackagesShowcase
            onRequest={handleRequest}
            heading="Choose your package"
            subtitle="All packages include personalized guidance from our team."
            compact
          />

          <section className="mb-12 rounded-[44px] bg-pg-bg2 p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Free checklist downloads</h2>
            <p className="mt-2 text-sm text-pg-label2">
              Request the Winter 2027 checklist, document checklist or cost sheet on WhatsApp or by email. No full sign-up required.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton label="Request checklists on WhatsApp" />
              <Button asChild variant="outline">
                <a href="mailto:publicgermany@outlook.com?subject=Checklist%20request">Request by email</a>
              </Button>
            </div>
          </section>

          <section
            aria-labelledby="third-party-costs-heading"
            className="rounded-xl border-2 border-amber-300 bg-amber-50 p-5 sm:p-7"
          >
            <h2 id="third-party-costs-heading" className="text-xl font-bold text-amber-950">
              Third-Party Fees Not Included
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-950">
              These external costs are separate from our service fees and are paid by the student. Amounts below are estimates or reference rates, can change, and should be confirmed with the relevant authority or provider before payment.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-sm text-amber-950">
              <li>University and uni-assist application fees: estimated ₹15,000–₹25,000 depending on applications</li>
              <li>APS Certificate fee: ₹18,000</li>
              <li>dMAT exam fee: €150 (for affected Master’s fields; confirm the official APS and dMAT order for your university requirements)</li>
              <li>TestAS exam fee</li>
              <li>IELTS, PTE, and Goethe-Institut language exam fees</li>
              <li>Blocked Account (Sperrkonto) deposit: €12,153, plus setup charges</li>
              <li>German health insurance</li>
              <li>Visa application fee: €75; CSP charges: approximately ₹1,100</li>
              <li>VFS service charges: ₹1,000–₹3,500</li>
              <li>Courier, notarization, and postage charges</li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-amber-950">
              Optional INR-to-EUR application-fee coordination may be available. The related third-party fee remains separate from the service package; payment evidence and confirmation are shared.
            </p>
          </section>

          <section id="individual-services-info" className="mt-12">
            <div className="mb-5 text-center">
              <h2 className="text-2xl md:text-3xl font-bold">Individual Services</h2>
              <p className="mt-2 text-muted-foreground">Focused, à-la-carte support starting at ₹1,000.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {INDIVIDUAL_SERVICES.map((service) => (
                <article key={service.name} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold">{service.name}</h3>
                    <span className="shrink-0 font-bold">₹{service.price.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Focused support for this specific part of the Germany application process.</p>
                  <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                    <a href={getWhatsAppUrl(`Hey Roshn, I want to ask about ${service.name}.`)} target="_blank" rel="noreferrer">Ask about this service on WhatsApp</a>
                  </Button>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-12 rounded-lg border border-border bg-card p-5 text-center">
            <h2 className="text-xl font-bold">Estimated Study Budget</h2>
            <p className="mt-2 text-muted-foreground">
              Estimated total from preparation to arrival: <strong>₹{STUDY_COST.minimumLakh} lakh–₹{STUDY_COST.maximumLakh} lakh</strong>, using a reference rate of €1 = ₹{STUDY_COST.exchangeRate}, checked {STUDY_COST.checkedDate}. This excludes consultancy fees; private-university applicants should add tuition fees. Actual costs and exchange rates vary.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Public university tuition reality: public universities may charge little or no tuition, but semester fees, blocked account funds, living costs, APS, dMAT, IELTS, visa and VFS costs remain separate.
            </p>
          </section>

          <section className="mt-12 grid gap-4 md:grid-cols-2">
            <article className="rounded-[44px] border border-pg-sep p-6">
              <h2 className="text-xl font-bold">Admission and visa package rollover</h2>
              <p className="mt-2 text-sm text-pg-label2">{PAY_AFTER_ADMISSION_ROLLOVER}</p>
              <p className="mt-2 text-sm text-pg-label2">{PAY_AFTER_ADMISSION_PATH_A_RULE}</p>
            </article>
            <article className="rounded-[44px] border border-pg-sep p-6">
              <h2 className="text-xl font-bold">Withdrawal and refund summary</h2>
              <p className="mt-2 text-sm text-pg-label2">
                Cancellations before onboarding are eligible for a full refund. After onboarding, post-onboarding withdrawal generally makes 50% of the selected admission or visa fee payable. Read the refund policy for each payment path.
              </p>
              <Link to="/refund-policy" className="mt-3 inline-block text-sm font-semibold text-pg-accent hover:underline">
                Read refund policy
              </Link>
            </article>
          </section>

          <section className="mt-12 grid gap-4 md:grid-cols-2">
            <article className="rounded-[44px] border border-pg-sep p-6">
              <h2 className="text-xl font-bold">CGPA eligibility</h2>
              <p className="mt-2 text-sm text-pg-label2">
                CGPA 7.5+ stands a good chance because many programmes ask for around 2.5 German GPA or better. Below 7.5, course selection and conversion matter more.
              </p>
            </article>
            <article className="rounded-[44px] border border-pg-sep p-6">
              <h2 className="text-xl font-bold">Winter 2027 timeline</h2>
              <p className="mt-2 text-sm text-pg-label2">
                IELTS → APS/dMAT if required → shortlist and applications → admission offer → blocked account → visa.
              </p>
            </article>
          </section>
        </div>

        <div className="border-t border-border" />
        <LandingFAQ />
      </main>

      <PublicFooter />
    </div>
  );
};

export default PublicServices;
