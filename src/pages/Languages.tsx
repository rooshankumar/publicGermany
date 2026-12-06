import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import logos from '@/assets/logos.png';

type CourseTableProps = {
  title: string;
  rows: [string, string, string, string][];
};

const CourseTable = ({ title, rows }: CourseTableProps) => (
  <section className="mt-8">
    <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-primary">{title}</h3>
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted/60">
          <tr>
            {['Course', 'Duration', 'Session length', 'Fee'].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 text-left font-semibold">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([course, duration, session, fee]) => (
            <tr key={course} className="border-t">
              <th scope="row" className="px-4 py-3 text-left font-medium">{course}</th>
              <td className="px-4 py-3 text-muted-foreground">{duration}</td>
              <td className="px-4 py-3 text-muted-foreground">{session}</td>
              <td className="px-4 py-3 text-right font-bold text-primary">{fee}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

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

        {(!service || service === 'ielts') && <section aria-labelledby="ielts-heading" className="rounded-xl border bg-card p-5 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="ielts-heading" className="text-2xl font-bold">IELTS Academic</h2>
              <p className="mt-1 text-muted-foreground">Expert-led by Ruchi Gulatee Puri — 17+ years of experience</p>
            </div>
            <div className="rounded-lg bg-primary/5 px-4 py-2">
              <span className="text-xl font-extrabold text-primary">₹5,999</span>
              <span className="ml-2 text-sm text-muted-foreground">full course</span>
            </div>
          </div>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            IELTS preparation focused on exam strategy and scoring technique, not general English instruction.
          </p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <li>Live classes with real-time instruction</li>
            <li>Mock tests to track progress toward your target band</li>
            <li>Study materials included</li>
            <li>Personalized guidance throughout</li>
            <li>Classes on alternate days, 3–4 sessions per week</li>
            <li>1.5 hours per class; 20 classes (30 regular one-hour sessions)</li>
          </ul>
          <p className="mt-4 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            Exam-strategy focused. If you need to build English fluency from the ground up, contact us about language options first.
          </p>
        </section>}

        {(!service || service === 'german') && <section aria-labelledby="german-heading" className="mt-8 rounded-xl border bg-card p-5 sm:p-8">
          <h2 id="german-heading" className="text-2xl font-bold">German Language Courses</h2>
          <p className="mt-1 text-muted-foreground">C1-certified, industry-experienced educators. Goethe, TELC &amp; ÖSD-aligned exam prep, conversation-focused practice, and an internal exam after every level.</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <article className="rounded-lg border bg-muted/30 p-4">
              <h3 className="font-bold">Shalini Chauhan</h3>
              <p className="mt-1 text-sm text-muted-foreground">Master's in German Studies · C1 (Goethe-Institut) · 8+ years teaching across freelance, institute &amp; corporate settings</p>
            </article>
            <article className="rounded-lg border bg-muted/30 p-4">
              <h3 className="font-bold">Esha Chowdhury</h3>
              <p className="mt-1 text-sm text-muted-foreground">M.Tech Software Engineering · C1 German (Goethe-Institut) · DELF A1 French · 8 yrs language teaching, 14 yrs overall</p>
            </article>
          </div>

          <CourseTable
            title="Lateral Courses"
            rows={[
              ['Lateral A1', '60 hrs (2 mo)', '1.5 hrs', '₹15,000'],
              ['Lateral A2', '80 hrs (2.5 mo)', '1.5 hrs', '₹15,000'],
              ['Lateral B1', '120 hrs (4 mo)', '1.5 hrs', '₹16,000'],
              ['Lateral B2.1', '100 hrs (3 mo)', '1.5 hrs', '₹16,000'],
              ['Lateral B2.2', '120 hrs (4 mo)', '1.5 hrs', '₹16,000'],
              ['Lateral C1.1', '120 hrs (4 mo)', '1.5 hrs', '₹17,000'],
              ['Lateral C1.2', '120 hrs (4 mo)', '1.5 hrs', '₹17,000'],
            ]}
          />
          <CourseTable
            title="Exam Prep Courses"
            rows={[
              ['Exam Prep A1', '20 hrs (14 days)', '1.5 hrs', '₹6,000'],
              ['Exam Prep A2', '20 hrs (14 days)', '1.5 hrs', '₹6,000'],
              ['Exam Prep B1', '40 hrs (26 days)', '1.5 hrs', '₹8,000'],
              ['Exam Prep B2', '40 hrs (26 days)', '1.5 hrs', '₹9,000'],
            ]}
          />
          <CourseTable
            title="Fast Track (Exam Prep included)"
            rows={[
              ['A1+A2 Fast Track', '120 hrs (2.5 mo)', '2.5 hrs', '₹24,000'],
              ['B1 Fast Track', '150 hrs (3 mo)', '2.5 hrs', '₹21,000'],
              ['B2 Fast Track', '220 hrs (4.5 mo)', '2.5 hrs', '₹25,000'],
            ]}
          />
          <CourseTable
            title="Super Fast Track (Exam Prep included)"
            rows={[
              ['A1+A2 Super Fast Track', '120 hrs (1.5 mo)', '4.5 hrs', '₹24,000'],
              ['B1 Super Fast Track', '150 hrs (2 mo)', '4.5 hrs', '₹21,000'],
              ['B2 Super Fast Track', '220 hrs (2.5 mo)', '4.5 hrs', '₹25,000'],
            ]}
          />

          <p className="mt-5 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            Also included: additional study materials, free access to all session recordings, and complimentary culture-sensitization training.
          </p>
        </section>}

        {(!service || service === 'blocked-account') && <section aria-labelledby="finance-heading" className="mt-8 rounded-xl border bg-card p-5 sm:p-8">
          <h2 id="finance-heading" className="text-2xl font-bold">Blocked Account &amp; Education Loan</h2>
          <p className="mt-1 font-medium text-muted-foreground">Vijay</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Financing built around what a Germany application actually needs — your blocked account and an education loan sized and priced for a German university budget, not a generic study-abroad product.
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
