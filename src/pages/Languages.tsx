import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import logos from '@/assets/logos.png';
import LanguageCourseCatalog from '@/components/LanguageCourseCatalog';

const Languages = () => {
  const { service } = useParams();
  const navigate = useNavigate();
  const serviceTitles: Record<string, string> = {
    ielts: 'IELTS Academic',
    german: 'German Language Courses',
    'blocked-account': 'Blocked Account & Education Loan',
  };
  const isValidService = !service || Object.prototype.hasOwnProperty.call(serviceTitles, service);
  const pageTitle = service ? serviceTitles[service] : 'Languages';

  useEffect(() => {
    const previousTitle = document.title;
    window.scrollTo(0, 0);
    document.title = `${pageTitle} | publicgermany`;
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute(
      'content',
      'Meet our instructors and explore course details, session schedules, and fees.'
    );

    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== null) meta.setAttribute('content', previousDescription);
    };
  }, [pageTitle]);

  if (!isValidService) return <Navigate to="/languages" replace />;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <img src={logos} alt="publicgermany logo" className="h-8 w-8 object-contain" />
            <span className="text-base font-bold">publicgermany</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/">Home</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/auth">Sign in</Link></Button>
          </div>
        </div>
        <div className="german-stripe w-full" />
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 gap-2"
          onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/')}
        >
          <ArrowLeft className="h-4 w-4" />Back to previous
        </Button>

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{pageTitle}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground sm:text-lg">
            {service === 'blocked-account'
              ? 'Financing guidance for your Germany study journey.'
              : 'Meet your instructors and compare course schedules, durations, and fees.'}
          </p>
        </div>

        {(!service || service === 'ielts' || service === 'german') && (
          <LanguageCourseCatalog
            showIelts={!service || service === 'ielts'}
            showGerman={!service || service === 'german'}
          />
        )}

        {(!service || service === 'blocked-account') && <section aria-labelledby="finance-heading" className="mt-8 rounded-xl border bg-card p-5 sm:p-8">
          <h2 id="finance-heading" className="text-2xl font-bold">Blocked Account &amp; Education Loan</h2>
          <p className="mt-1 font-medium text-muted-foreground">Vijay</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Financing built around what a Germany application actually needs - your blocked account and an education loan sized and priced for a German university budget, not a generic study-abroad product.
          </p>
          <div className="mt-5 inline-flex items-baseline gap-2 rounded-lg bg-primary/5 px-4 py-3">
            <span className="text-xl font-extrabold text-primary">Free</span>
            <span className="text-sm text-muted-foreground">guidance &amp; coordination</span>
          </div>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <li>Low rate of interest, specifically for Germany-bound students</li>
            <li>Minimal insurance requirements compared to standard study loans</li>
            <li>Guidance on blocked account setup and funding</li>
            <li>Support sized to your course, city, and university</li>
          </ul>
        </section>}
      </main>
      <footer className="border-t py-5 text-center text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">publicgermany</Link>
      </footer>
    </div>
  );
};

export default Languages;
