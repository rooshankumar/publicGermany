import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import PackagesShowcase from '@/components/PackagesShowcase';
import LandingFAQ from '@/components/LandingFAQ';
import logos from '@/assets/logos.png';
import { useServicesCatalog, type ServicePackageRow } from '@/hooks/useServiceData';

const PublicServices: React.FC = () => {
  const navigate = useNavigate();
  const { data: services = [] } = useServicesCatalog();
  const individualServices = services.filter((service) => service.kind === 'individual');

  // Set SEO meta tags
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Germany Study Abroad Service Packages | publicgermany';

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
    setMeta('og:title', 'Germany Study Abroad Service Packages — publicgermany', 'property');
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
    // Send guests to auth, then back to services with the package preselected.
    const next = encodeURIComponent(`/services?package=${pkg.slug}`);
    navigate(`/auth?next=${next}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Public header */}
      <header className="sticky top-0 z-40 w-full border-b bg-card/95 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
          <Link to="/" className="flex items-center gap-2">
            <img src={logos} alt="publicgermany logo" className="h-8 w-8 object-contain" />
            <span className="font-bold text-base">publicgermany</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/">Home</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/auth">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/auth">Get started</Link>
            </Button>
          </div>
        </div>
        <div className="german-stripe w-full" />
      </header>

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <Button asChild variant="ghost" size="sm" className="gap-2 mb-2">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" /> Back to home
            </Link>
          </Button>
          <div className="text-center max-w-3xl mx-auto pt-2">
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
              Study in Germany — Service Packages
            </h1>
            <p className="text-muted-foreground md:text-lg">
              Your Partner for German Public Universities. Transparent pricing and personalized admission and visa support.
            </p>
          </div>

          <PackagesShowcase
            onRequest={handleRequest}
            heading="Choose your package"
            subtitle="All packages include personalized guidance from our team."
            compact
          />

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
              <li>dMAT exam fee: €150 (for affected Master's fields; required before APS where applicable)</li>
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
              {individualServices.map((service) => (
                <article key={service.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold">{service.name}</h3>
                    <span className="shrink-0 font-bold">{service.priceLabel}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.fullDescription}</p>
                  <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                    <Link to="/auth?next=%2Fservices">Sign in to request</Link>
                  </Button>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-12 rounded-lg border border-border bg-card p-5 text-center">
            <h2 className="text-xl font-bold">Estimated Study Budget</h2>
            <p className="mt-2 text-muted-foreground">
              Estimated total from preparation to arrival: <strong>₹15.9 lakh–₹16.8 lakh</strong>, using a reference rate of €1 = ₹102 (20 November 2026). This excludes consultancy fees; private-university applicants should add tuition fees. Actual costs and exchange rates vary.
            </p>
          </section>
        </div>

        <div className="border-t border-border" />
        <LandingFAQ />
      </main>

      <footer className="border-t border-border py-6 text-xs text-muted-foreground">
        <div className="max-w-6xl mx-auto px-4 text-center space-y-2">
          <p>Your Partner for German Public Universities · © {new Date().getFullYear()} Public Germany</p>
          <p>ROSHN GLOBAL · Sole Proprietorship / Micro Enterprise · NIC 85500 · Udyam: UDYAM-BR-26-0260208</p>
          <p>Incorporated 01/09/2025 · Udyam registered/classified 20/11/2026 · Patna, Bihar, India 800003</p>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            <Link to="/refund-policy" className="hover:underline">Refund &amp; Cancellation</Link>
            <Link to="/contact" className="hover:underline">Contact</Link>
            <a href="mailto:publicgermany@outlook.com" className="hover:underline">Email</a>
            <a href="https://www.instagram.com/publicgermany/" target="_blank" rel="noreferrer" className="hover:underline">Instagram</a>
            <a href="https://t.me/publicgermany" target="_blank" rel="noreferrer" className="hover:underline">Telegram</a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default PublicServices;
