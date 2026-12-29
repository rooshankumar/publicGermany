import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Target, Plane, FileText, MessagesSquare, Luggage, Menu, X } from 'lucide-react';
import FlowerThemeToggle from '@/components/FlowerThemeToggle';
import SocialLinks from '@/components/SocialLinks';
import {
  ADMISSION_DEFINITION,
  PAY_AFTER_ADMISSION_PATH_A_RULE,
  PAY_AFTER_ADMISSION_ROLLOVER,
  REFUND_SUMMARY,
  STUDY_COST,
} from '@/lib/servicePricing';
import { getWhatsAppUrl } from '@/lib/publicLinks';
import PgLogo from '@/components/PgLogo';
import { useServicePackages } from '@/hooks/useServiceData';
import { supabase } from '@/integrations/supabase/client';

// April 2024 → now
const START_DATE = new Date('2024-04-01T00:00:00Z');
const useYearsOfExperience = () => {
  return useMemo(() => {
    const now = new Date();
    const years = (now.getTime() - START_DATE.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    if (years < 1) {
      const months = Math.max(1, Math.round(years * 12));
      return `${months} month${months === 1 ? '' : 's'}`;
    }
    return `${Math.floor(years)}+ years`;
  }, []);
};

const useLiveStats = () => {
  const [students, setStudents] = useState<number | null>(null);
  useEffect(() => {
    (async () => {
      const { count } = await supabase
        .from('profiles')
        .select('user_id', { count: 'exact', head: true });
      if (typeof count === 'number') setStudents(count);
    })();
  }, []);
  return { students };
};

type LiveReview = {
  id: string;
  rating: number;
  review_text: string;
  achievement_note?: string | null;
  service_type: string | null;
  created_at: string;
  profiles?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  university_name?: string | null;
};

const useLiveReviews = (limit = 8) => {
  const [reviews, setReviews] = useState<LiveReview[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await (supabase as any)
        .from('reviews')
        .select('id, user_id, rating, review_text, university_name, achievement_note, service_type, created_at, profiles ( full_name, avatar_url )')
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(limit);
      const reviewRows = (data || []) as Array<LiveReview & { user_id: string }>;
      const userIds = Array.from(new Set(reviewRows.map((review) => review.user_id).filter(Boolean)));
      let applications: Array<{ user_id: string; university_name: string | null; program_name: string | null }> = [];
      if (userIds.length > 0) {
        const { data: applicationRows } = await (supabase as any)
          .from('applications')
          .select('user_id, university_name, program_name')
          .in('user_id', userIds)
          .not('university_name', 'is', null)
          .limit(userIds.length * 5);
        applications = (applicationRows || []) as typeof applications;
      }
      setReviews(reviewRows.map((review) => {
        const application = applications.find((row) => row.user_id === review.user_id);
        return {
          ...review,
          university_name: review.university_name || application?.university_name || null,
        };
      }));
    })();
  }, [limit]);
  return reviews;
};

// ---------- Header ----------
const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="pg-blur sticky top-0 z-50 border-b border-pg-sep">
      <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-2 px-4 sm:px-6 lg:h-[52px]">
        <Link to="/" className="flex shrink-0 items-center"><PgLogo /></Link>
        <nav className="hidden lg:flex gap-6">
          <Link to="/" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">Home</Link>
          <Link to="/services" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">Services</Link>
          <Link to="/resources" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">Resources</Link>
          <Link to="/blog" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">Blog</Link>
          <a href="#stories" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">Stories</a>
          <Link to="/about" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">About</Link>
          <Link to="/contact" className="text-[14px] font-medium text-pg-label2 hover:text-pg-label transition-colors">Contact</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2 lg:gap-3">
          <Link to="/profile-check" className="!hidden pg-btn pg-btn-primary pg-btn-sm lg:!inline-flex">Free profile check</Link>
          <FlowerThemeToggle />
          <button
            type="button"
            className="-mr-1.5 shrink-0 p-1.5 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-5 h-5 text-pg-label" /> : <Menu className="w-5 h-5 text-pg-label" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="absolute left-0 right-0 top-16 border-b border-pg-sep bg-pg-bg shadow-lg lg:hidden">
          <div className="flex flex-col gap-1 px-6 py-4">
            <Link to="/" onClick={() => setOpen(false)} className="py-2 text-[15px] font-medium text-pg-label">Home</Link>
            <Link to="/services" onClick={() => setOpen(false)} className="text-[15px] font-medium text-pg-label">Services</Link>
            <Link to="/resources" onClick={() => setOpen(false)} className="py-2 text-[15px] font-medium text-pg-label">Resources</Link>
            <Link to="/blog" onClick={() => setOpen(false)} className="py-2 text-[15px] font-medium text-pg-label">Blog</Link>
            <a href="#stories" onClick={() => setOpen(false)} className="py-2 text-[15px] font-medium text-pg-label">Stories</a>
            <Link to="/about" onClick={() => setOpen(false)} className="py-2 text-[15px] font-medium text-pg-label">About</Link>
            <Link to="/contact" onClick={() => setOpen(false)} className="py-2 text-[15px] font-medium text-pg-label">Contact</Link>
            <Link to="/profile-check" onClick={() => setOpen(false)} className="mt-2 pg-btn pg-btn-primary w-full">Free profile check</Link>
          </div>
        </div>
      )}
    </header>
  );
};

// ---------- Hero ----------
const Hero: React.FC = () => {
  const years = useYearsOfExperience();
  return (
    <section className="relative overflow-hidden px-5 py-12 sm:px-6 sm:py-16 lg:py-10">
      <div className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="text-center lg:text-left">
          <div className="mb-5 flex justify-center lg:justify-start">
            <span className="rounded-full border border-pg-accent/20 bg-pg-accent/10 px-3 py-1.5 text-xs font-semibold text-pg-accent">
              Your Germany study journey
            </span>
          </div>
          <h1 className="mx-auto mb-4 max-w-[680px] text-[clamp(32px,6vw,52px)] font-bold leading-[1.06] tracking-[-0.02em] text-pg-label lg:mx-0">
            Study in Germany,<br />without the guesswork<span className="text-pg-accent">.</span>
          </h1>
          <p className="mx-auto mb-7 max-w-[520px] text-[16px] leading-relaxed text-pg-label2 sm:text-[18px] lg:mx-0">
            One guided path through APS, university applications, and your visa, start to finish.
          </p>
          <div className="mb-6 flex flex-nowrap justify-center gap-1.5 sm:gap-2.5 lg:justify-start">
            <Link to="/profile-check" className="pg-btn pg-btn-primary !px-1.5 !py-2 !text-[11px] max-[359px]:!text-[10px] sm:!px-4 sm:!py-3 sm:!text-sm">Free profile check</Link>
            <a href="#features" className="pg-btn pg-btn-secondary !px-1.5 !py-2 !text-[11px] max-[359px]:!text-[10px] sm:!px-4 sm:!py-3 sm:!text-sm">See how it works</a>
            <Link to="/auth" className="pg-btn pg-btn-secondary !px-1.5 !py-2 !text-[11px] max-[359px]:!text-[10px] sm:!px-4 sm:!py-3 sm:!text-sm">Sign in</Link>
          </div>
          <p className="mb-4 text-[12.5px] text-pg-label2">Free profile check, no payment, reply within 24 hours.</p>
          <p className="mx-auto mb-5 max-w-[520px] text-[12.5px] text-pg-label2 lg:mx-0">
            Nobody can promise an admission or a visa. I plan it properly and do my best.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[13px] text-pg-label3 lg:justify-start">
            <span><b className="font-semibold text-pg-label2">7-10</b> targeted applications</span>
            <span className="hidden h-[3px] w-[3px] rounded-full bg-pg-label3 sm:block" />
            <span><b className="font-semibold text-pg-label2">{years}</b> of experience</span>
            <span className="hidden h-[3px] w-[3px] rounded-full bg-pg-label3 sm:block" />
            <span>Since <b className="font-semibold text-pg-label2">April 2024</b></span>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-[min(78vw,360px)] lg:mx-0 lg:mt-0 lg:w-[min(100%,390px)]" aria-label="Kia in Germany">
          <a
            href="https://www.instagram.com/publicgermany/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Public Germany on Instagram"
            className="absolute left-[6%] top-[2%] h-[88%] w-[88%] overflow-hidden rounded-full border-[6px] border-pg-bg bg-pg-bg2 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.3)] transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pg-accent sm:border-8"
          >
            <img
              className="h-full w-full object-cover object-[50%_26%]"
              src="/kia-homepage.png"
              alt="Kia, in a close portrait on a German university campus"
              fetchPriority="high"
            />
          </a>
          <div className="absolute bottom-[3%] right-[0%] rounded-full border border-pg-sep bg-pg-bg px-3 py-2 text-[11px] font-semibold text-pg-label shadow-lg sm:px-4 sm:text-sm">
            Hi juniors, I am Kia.
          </div>
        </div>
      </div>
      <img
        src="/flower.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 animate-[spin_60s_linear_infinite] object-contain opacity-25 motion-reduce:animate-none md:bottom-[-116px] md:right-[-84px] md:h-[340px] md:w-[340px]"
      />
    </section>
  );
};

// ---------- Features ----------
const FEATURES = [
  { icon: ClipboardList, title: 'APS certification', desc: 'Step-by-step help with the document every application needs.' },
  { icon: Target, title: 'University fit', desc: 'A shortlist matched to your grades, budget, and course.' },
  { icon: Plane, title: 'Visa support', desc: 'Full guidance from blocked account to VFS appointment.' },
  { icon: FileText, title: 'Documents', desc: "SOPs, LORs, and CVs reviewed until they're ready." },
  { icon: MessagesSquare, title: '1:1 consultations', desc: 'Course and university questions answered personally.' },
  { icon: Luggage, title: 'Pre-departure', desc: 'Housing, insurance, and settling-in support.' },
] as const;

const Features: React.FC = () => (
  <section id="features" className="bg-pg-bg2 py-16 sm:py-20">
    <div className="max-w-[1080px] mx-auto px-6">
      <div className="text-center max-w-[520px] mx-auto mb-8">
        <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent mb-1.5">What's inside</div>
        <h2 className="text-[clamp(24px,4vw,32px)]">Everything your file needs</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-pg-bg rounded-[14px] p-5 border border-pg-sep/60">
            <Icon className="w-[22px] h-[22px] text-pg-label mb-2.5" strokeWidth={1.8} />
            <h3 className="text-[15.5px] font-semibold mb-1 text-pg-label">{title}</h3>
            <p className="text-[13.5px] leading-[1.4] text-pg-label2">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ---------- Testimonials ----------
const Stars: React.FC<{ n: number }> = ({ n }) => (
  <div className="text-pg-gold text-[11px] leading-none">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</div>
);

const ReviewCard: React.FC<{ r: LiveReview }> = ({ r }) => {
  const [expanded, setExpanded] = useState(false);
  const text = r.review_text || '';
  const isLong = text.length > 180;
  const fullName = r.profiles?.full_name?.trim();
  const name = fullName || 'Student';
  const university = r.university_name?.trim();
  return (
    <div className={`snap-start shrink-0 w-[260px] bg-pg-bg2 rounded-[14px] p-[18px] flex flex-col gap-2 ${expanded ? 'self-start' : ''}`}>
      <div className="flex items-center gap-2.5">
        {r.profiles?.avatar_url ? (
          <img
            src={r.profiles.avatar_url}
            alt={name}
            className="h-[34px] w-[34px] rounded-full object-cover"
          />
        ) : (
          <div className="w-[34px] h-[34px] rounded-full bg-pg-label text-pg-bg flex items-center justify-center font-semibold text-[13px]">
            {name[0].toUpperCase()}
          </div>
        )}
        <div>
          <div className="font-semibold text-[13.5px] text-pg-label">{name}</div>
          <div className="text-[11.5px] text-pg-label3">
            {university || (r.service_type && r.service_type !== 'general' ? r.service_type : 'Verified student review')}
          </div>
          {r.achievement_note && <div className="text-[11.5px] text-pg-label3">{r.achievement_note}</div>}
        </div>
      </div>
      <Stars n={Math.max(1, Math.min(5, Math.round(r.rating)))} />
      <p className={`text-[13px] text-pg-label2 leading-[1.45] whitespace-pre-line ${expanded ? '' : 'line-clamp-5'}`}>{text}</p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="self-start text-[12px] font-semibold text-pg-accent hover:underline"
        >
          {expanded ? 'Show less' : 'Read full review'}
        </button>
      )}
    </div>
  );
};

const Testimonials: React.FC = () => {
  const reviews = useLiveReviews(8);
  if (reviews.length === 0) return null;
  return (
    <section id="stories" className="py-16 sm:py-20">
      <div className="max-w-[1080px] mx-auto px-6 mb-6">
        <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent mb-1.5">Testimonials</div>
        <h2 className="text-[clamp(24px,4vw,32px)]">Students share their experience</h2>
      </div>
      <div className="pg-carousel flex items-start gap-3 overflow-x-auto snap-x snap-mandatory px-6 pb-2">
        {reviews.map((r) => <ReviewCard key={r.id} r={r} />)}
      </div>
      <div className="max-w-[1080px] mx-auto px-6 mt-4 text-right">
        <Link
          to="/reviews/all"
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-pg-accent hover:underline"
        >
          Read all reviews <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>

  );
};

// ---------- Process ----------
const STEPS = [
  { n: '01', title: 'Create your profile', desc: 'Academics, budget, target course.' },
  { n: '02', title: 'Get your checklist', desc: 'Shortlisted universities & documents.' },
  { n: '03', title: 'Track progress', desc: 'Every deadline, one dashboard.' },
  { n: '04', title: 'Reach Germany', desc: 'Offer, visa, departure.' },
];

const Process: React.FC = () => (
  <section className="bg-pg-bg2 py-16 sm:py-20">
    <div className="max-w-[1080px] mx-auto px-6">
      <div className="text-center max-w-[520px] mx-auto mb-8">
        <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent mb-1.5">How it works</div>
        <h2 className="text-[clamp(24px,4vw,32px)]">Four steps, one file</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {STEPS.map((s) => (
          <div key={s.n} className="bg-pg-label text-pg-bg dark:bg-pg-bg3 dark:text-pg-label rounded-[14px] p-5">
            <div className="text-[12px] font-bold text-pg-label3 dark:text-pg-label2 mb-2">{s.n}</div>
            <h4 className="text-pg-bg dark:text-pg-label text-[14.5px] font-semibold mb-1">{s.title}</h4>
            <p className="text-pg-label3 text-[12px] leading-[1.4]">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ---------- Partner Services (IELTS, Loan, German) ----------
const PartnerServices: React.FC = () => {
  const navigate = useNavigate();
  type CardItem = { id: 'ielts' | 'blocked-account' | 'german'; tag: string; title: string; who: string; price: string; free: boolean };
  const CARDS: CardItem[] = [
    {
      id: 'ielts',
      tag: 'IELTS',
      title: 'IELTS Academic',
      who: 'Ruchi Gulatee Puri · 17+ years experience',
      price: '₹5,999',
      free: false,
    },
    {
      id: 'blocked-account',
      tag: 'Finance',
      title: 'Blocked Account & Education Loan',
      who: 'Vijay',
      price: '',
      free: true,
    },
    {
      id: 'german',
      tag: 'Language',
      title: 'German Language Courses',
      who: 'Shalini Chauhan & Esha Chowdhury',
      price: '₹6,000',
      free: false,
    },
  ];

  return (
    <section className="bg-pg-bg2 py-16 sm:py-20">
      <div className="max-w-[1080px] mx-auto px-6">
        <div className="flex justify-between items-start gap-6 mb-9">
          <div>
            <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent mb-2.5">
              Beyond the application
            </div>
            <h2 className="text-[clamp(24px,4vw,32px)] max-w-[440px]">
              Everything else your Germany file needs
            </h2>
            <p className="text-[14.5px] text-pg-label2 mt-2 max-w-[480px] leading-[1.6]">
              IELTS, financing, and German language - vetted specialists, one tap away from the full picture.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-[14px]">
          {CARDS.map((card) => (
            <Link
              to={`/languages/${card.id}`}
              key={card.id}
              className="block bg-pg-bg border border-pg-sep/60 rounded-[14px] p-5 sm:p-6 text-left w-full transition-all duration-200 hover:border-pg-accent hover:-translate-y-[3px] hover:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.35)] group"
            >
              <span className="inline-block text-[10.5px] font-bold tracking-[0.06em] uppercase text-pg-accent bg-pg-accent/10 border border-pg-accent/20 px-2.5 py-1 rounded-full mb-3.5">
                {card.tag}
              </span>
              <h3 className="text-[17px] font-bold mb-1 text-pg-label">{card.title}</h3>
              <div className="text-[12px] text-pg-label3 mb-3.5">{card.who}</div>
              <div className={`text-[15px] font-extrabold mb-3 ${card.free ? 'text-pg-green' : 'text-pg-label'}`}>
                {card.free ? 'Free' : <><span className="text-[11px] font-semibold text-pg-label3 uppercase tracking-[0.04em]">From </span>{card.price}</>}
              </div>
              <div className="text-[13px] font-bold text-pg-accent flex items-center gap-1.5">
                View full details
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-[3px]">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

    </section>
  );
};

// ---------- Pricing ----------
const Pricing: React.FC = () => {
  const { data: packages = [] } = useServicePackages();
  const fallbackCards = [
    { id: 'admission', slug: 'standard-admission', title: 'Admission', priceLabel: '₹35,000', paymentSummary: 'Standard', badge: null, highlighted: false, description: '', features: [] },
    { id: 'admission-later', slug: 'pay-after-admission', title: 'Admission - pay later', priceLabel: '₹60,000', paymentSummary: '₹5,000 advance + ₹55,000 after first admission', badge: null, highlighted: true, description: '', features: [] },
    { id: 'visa', slug: 'standard-visa', title: 'Visa', priceLabel: '₹20,000', paymentSummary: 'Standard', badge: null, highlighted: false, description: '', features: [] },
    { id: 'visa-later', slug: 'pay-after-visa', title: 'Visa - pay later', priceLabel: '₹25,000', paymentSummary: '₹5,000 advance + ₹20,000 after visa', badge: null, highlighted: false, description: '', features: [] },
  ];
  const cards = packages.length > 0 ? packages : fallbackCards;
  return (
    <section id="pricing" className="py-16 sm:py-20">
      <div className="max-w-[1080px] mx-auto px-6 mb-7">
        <div className="text-center max-w-[520px] mx-auto">
          <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent mb-1.5">Pricing</div>
          <h2 className="text-[clamp(24px,4vw,32px)] mb-2">A package for wherever you're starting</h2>
          <p className="text-[15.5px] text-pg-label2">Transparent, staged pricing - no surprise fees mid-application.</p>
          <p className="mt-3 text-[13px] text-pg-label2">
            Admission + Visa: <strong>₹55,000 standard</strong> or <strong>₹85,000 pay later</strong>.
          </p>
          <p className="mt-2 text-[13px] text-pg-label2">
            Work is the same. Pay now, you get a discount. Pay later, I wait and take more risk, so the price is higher.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 px-6 max-w-[1080px] mx-auto">
        {cards.map((p) => (
          <div
            key={p.id}
            className={`bg-pg-bg rounded-[20px] p-4 sm:p-5 flex flex-col relative border ${
              p.highlighted ? 'border-[1.5px] border-pg-accent shadow-[0_16px_32px_-12px_rgba(0,0,0,0.14)]' : 'border-pg-sep'
            }`}
          >
            {p.badge && (
              <span className="absolute -top-[11px] left-4 sm:left-5 bg-pg-accent text-white text-[10.5px] font-bold tracking-wide px-2.5 py-1 rounded-full">
                {p.badge}
              </span>
            )}
            <div className="text-[14px] sm:text-[15px] font-semibold mb-1 text-pg-label">{p.title}</div>
            <div className="text-[22px] sm:text-[26px] font-bold text-pg-label leading-none mb-0.5">{p.priceLabel}</div>
            <div className="text-[11px] sm:text-[11.5px] text-pg-label3 mb-3.5">{p.paymentSummary}</div>
            <ul className="mb-4 space-y-1.5">
              {p.features.slice(0, 4).map((f) => (
                <li key={f.id} className="flex gap-1.5 text-[12px] sm:text-[12.5px] text-pg-label">
                  <span className="text-pg-green font-bold shrink-0">✓</span>
                  {f.feature}
                </li>
              ))}
            </ul>
            <a
              href={getWhatsAppUrl(`Hi, I want to request the ${p.title} service for Germany.`)}
              target="_blank"
              rel="noreferrer"
              className={`pg-btn pg-btn-sm mt-auto w-full ${p.highlighted ? 'pg-btn-primary' : 'pg-btn-secondary'}`}
            >
              Request on WhatsApp
            </a>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-5 max-w-[1080px] px-6">
        <p className="text-center text-[12.5px] text-pg-label2">{ADMISSION_DEFINITION}</p>
        <p className="mt-2 text-center text-[12.5px] text-pg-label2">{REFUND_SUMMARY} <Link to="/refund-policy" className="font-semibold text-pg-accent hover:underline">Read refund policy</Link></p>
        <p className="mt-2 text-center text-[12.5px] text-pg-label2">{PAY_AFTER_ADMISSION_ROLLOVER} {PAY_AFTER_ADMISSION_PATH_A_RULE}</p>
        <p className="mt-3 text-center text-[12.5px] text-pg-label2">
          Nobody can promise an admission or a visa. I plan it properly and do my best.
        </p>
        <p className="mt-2 text-center text-[12px] text-pg-label3">
          Third-party costs excluded: APS, dMAT, IELTS, uni-assist, blocked account and visa/VFS.
        </p>
      </div>
    </section>
  );
};


// ---------- FAQ ----------
type FaqItem = { tag: 'What' | 'When' | 'How'; q: string; a: string };
type FaqCategory = 'general' | 'aps-docs' | 'applications' | 'visa';
type FaqGroup = { category: FaqCategory; label: string; items: FaqItem[] };

const FAQ_TABS: { id: FaqCategory; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'aps-docs', label: 'APS & Docs' },
  { id: 'applications', label: 'Applications' },
  { id: 'visa', label: 'Visa' },
];

const FAQ_GROUPS: FaqGroup[] = [
  {
    category: 'general',
    label: 'General',
    items: [
      { tag: 'What', q: "What's the first step to studying in Germany?", a: "Build your profile with us - academics, budget, and target course. We'll tell you within days whether Germany's a good fit and what your realistic university shortlist looks like." },
      { tag: 'When', q: 'When should I start the process?', a: 'Ideally 8–12 months before your intake. APS, applications, and visa processing all take time - starting early gives you room for delays without missing intake deadlines.' },
      { tag: 'How', q: 'Do I need to know German to apply?', a: 'Not for English-taught programs. But even A1–A2 German helps with daily life, part-time jobs, and visa interviews - we offer courses from A1 through C1.' },
      { tag: 'What', q: 'Can I apply with a 3-year degree?', a: 'Sometimes. Eligibility depends on university requirements, credit structure, course fit, and APS assessment.' },
    ],
  },
  {
    category: 'aps-docs',
    label: 'APS & Documents',
    items: [
      { tag: 'What', q: 'Do I need an APS certificate?', a: "Most Indian applicants need APS certification before German universities process their application. We'll confirm if it applies to your specific course and university." },
      { tag: 'How', q: 'Do I need dMAT for APS?', a: 'Only for affected fields. We confirm this from the APS and course requirements before you pay or take the exam.' },
      { tag: 'How', q: 'Do I need uni-assist or VPD?', a: 'Only for universities that use uni-assist or ask for a VPD. We check this before application and publish the exact requirement for your shortlist.' },
      { tag: 'What', q: 'Which documents do I need for applications?', a: 'Academic transcripts, degree certificates, SOP, LORs, CV, language proof (IELTS/German), and APS certificate - the exact list depends on your university and course.' },
      { tag: 'When', q: 'How long does APS take?', a: 'Typically 4–8 weeks from document submission to certificate, depending on your certificate type and current processing volumes.' },
    ],
  },
  {
    category: 'applications',
    label: 'Applications',
    items: [
      { tag: 'How', q: 'How many programmes are shortlisted?', a: 'Admission support typically includes approximately 8 shortlisted programmes based on your grades, budget, and course fit. Shortlisting is different from submitting applications; extra applications or changes after submission may incur additional charges.' },
      { tag: 'How', q: 'Is IELTS 6.0 or 6.5 enough?', a: 'It depends on the university and course. Many programmes require 6.5; some accept 6.0 or additional evidence.' },
      { tag: 'What', q: 'Can I change my field?', a: 'A field change is possible when your degree and application documents show enough relevant knowledge. Course selection matters more after a change.' },
      { tag: 'What', q: 'Do backlogs or a study gap stop me?', a: 'Not automatically. We check the number of backlogs, whether cleared, your gap reason, and the requirements of each target course.' },
      { tag: 'When', q: 'What is the Winter 2027 timeline?', a: 'Plan IELTS and German language work early, confirm APS and dMAT where required, finish the shortlist, submit applications, prepare for admission, open the blocked account, then apply for your visa.' },
    ],
  },
  {
    category: 'visa',
    label: 'Visa & Life in Germany',
    items: [
      { tag: 'How', q: 'How much should I budget for Germany?', a: `The government sets an annual blocked-account minimum that's revised periodically. A rough public-university budget is ₹${STUDY_COST.minimumLakh}–₹${STUDY_COST.maximumLakh} lakh at €1 = ₹${STUDY_COST.exchangeRate}, checked ${STUDY_COST.checkedDate}. This includes preparation and living estimates but excludes consultancy fees and private tuition. Re-check rates and deposits before payment.` },
      { tag: 'How', q: 'Do I need an education loan, or can I self-fund?', a: 'Either works. If you need a loan, we connect you with financing built specifically for Germany-bound students - low interest and minimal insurance requirements.' },
      { tag: 'When', q: 'When should I apply for my visa, and what will I need?', a: 'Apply as soon as you have your admission offer - ideally 3 months before travel, since VFS slots fill quickly. You will also need blocked-account confirmation, health insurance, accommodation proof, and a visa-specific SOP; we review each document before submission.' },
      { tag: 'What', q: 'Can I work in Germany during and after my studies?', a: 'International students can work up to 140 full or 280 half days per year. After graduation, eligible graduates can receive an 18-month residence permit to find qualified employment.' },
    ],
  },
];

const TagBadge: React.FC<{ tag: 'What' | 'When' | 'How' }> = ({ tag }) => (
  <span className="text-[9.5px] font-bold uppercase tracking-[0.04em] text-pg-accent bg-pg-accent/10 border border-pg-accent/20 px-[7px] py-[2px] rounded-full shrink-0 mr-2">
    {tag}
  </span>
);

const FAQ: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('general');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggleItem = useCallback((key: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const visibleGroups = FAQ_GROUPS.filter((group) => group.category === activeCategory);

  return (
    <section id="faq" className="bg-pg-bg2 py-16 sm:py-20">
      <div className="max-w-[1080px] mx-auto px-6">
        <div className="max-w-[720px] mx-auto">
          <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent mb-2.5">Questions</div>
          <h2 className="text-[clamp(24px,4vw,32px)] mb-1.5">Frequently asked</h2>
          <p className="text-[14px] sm:text-[15px] text-pg-label2 leading-[1.6] mb-8 max-w-[520px]">
            The what, when, and how of studying in Germany - organized by stage, so you only read what you need right now.
          </p>
        </div>

        <div className="mx-auto mb-8 flex max-w-[720px] gap-2 overflow-x-auto pb-2" role="tablist" aria-label="FAQ categories">
          {FAQ_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              id={`faq-tab-${tab.id}`}
              role="tab"
              aria-selected={activeCategory === tab.id}
              aria-controls={`faq-panel-${tab.id}`}
              tabIndex={activeCategory === tab.id ? 0 : -1}
              onClick={() => setActiveCategory(tab.id)}
              onKeyDown={(event) => {
                if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                const currentIndex = FAQ_TABS.findIndex((item) => item.id === tab.id);
                const nextIndex = event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? FAQ_TABS.length - 1
                    : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + FAQ_TABS.length) % FAQ_TABS.length;
                const nextTab = FAQ_TABS[nextIndex];
                setActiveCategory(nextTab.id);
                document.getElementById(`faq-tab-${nextTab.id}`)?.focus();
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-[12.5px] font-semibold transition-colors ${
                activeCategory === tab.id
                  ? 'bg-pg-accent border-pg-accent text-white'
                  : 'bg-pg-bg border-pg-sep text-pg-label2 hover:border-pg-accent hover:text-pg-label'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {visibleGroups.map((group) => (
          <div
            key={group.category}
            id={`faq-panel-${group.category}`}
            role="tabpanel"
            aria-labelledby={`faq-tab-${group.category}`}
            className="max-w-[720px] mx-auto"
          >
            {group.items.map((item, i) => {
              const key = `${group.category}-${i}`;
              const isOpen = openItems.has(key);
              return (
                <div
                  key={key}
                  className="bg-pg-bg border border-pg-sep rounded-[12px] mb-2.5 overflow-hidden transition-shadow duration-200 hover:border-pg-accent/40"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(key)}
                    className="w-full flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <TagBadge tag={item.tag} />
                    <span className="flex-1 text-[13.5px] sm:text-[14.5px] font-semibold text-pg-label leading-snug">
                      {item.q}
                    </span>
                    <span
                      className={`shrink-0 w-[22px] h-[22px] flex items-center justify-center text-pg-label3 text-[17px] font-light transition-transform duration-250 ${
                        isOpen ? 'rotate-45 text-pg-accent' : ''
                      }`}
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={`transition-all duration-300 ease overflow-hidden ${
                      isOpen ? 'max-h-[260px]' : 'max-h-0'
                    }`}
                  >
                    <div className="px-4 sm:px-5 pb-4 sm:pb-[18px] text-[13px] sm:text-[13.5px] text-pg-label2 leading-[1.65]">
                      {item.a}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
};

// ---------- Final CTA ----------
const FinalCTA: React.FC = () => (
  <section className="py-16 sm:py-20">
    <div className="max-w-[1080px] mx-auto px-6">
      <div className="relative overflow-hidden bg-pg-label text-pg-bg dark:bg-pg-bg3 dark:text-pg-label rounded-[44px] px-5 sm:px-8 py-10 sm:py-11 text-center">
        <img src="/flower.png" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 animate-[spin_60s_linear_infinite] object-contain opacity-25 motion-reduce:animate-none md:bottom-[-70px] md:right-[-48px] md:h-72 md:w-72" />
        <h2 className="text-pg-bg dark:text-pg-label text-[clamp(22px,3.6vw,30px)] mb-2">Get your free profile check.</h2>
        <p className="text-pg-label3 dark:text-pg-label2 mb-6 text-[15px]">12 questions, no payment, reply within 24 hours.</p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/profile-check" className="pg-btn pg-btn-primary">Free profile check</Link>
        </div>
        <p className="mt-5 text-[12.5px] text-pg-label3">Nobody can promise an admission or a visa. I plan it properly and do my best.</p>
      </div>
    </div>
  </section>
);

// ---------- Footer ----------
const Footer: React.FC = () => (
  <footer className="py-9 border-t border-pg-sep">
    <div className="max-w-[1080px] mx-auto px-6">
      <div className="flex justify-between items-center flex-wrap gap-3.5">
        <PgLogo />
        <div className="flex gap-5 flex-wrap">
          <Link to="/about" className="text-[13px] text-pg-label2 hover:text-pg-label">About us</Link>
          <Link to="/services" className="text-[13px] text-pg-label2 hover:text-pg-label">Services</Link>
          <Link to="/languages" className="text-[13px] text-pg-label2 hover:text-pg-label">Languages</Link>
          <a href="#stories" className="text-[13px] text-pg-label2 hover:text-pg-label">Stories</a>
          <Link to="/resources" className="text-[13px] text-pg-label2 hover:text-pg-label">Resources</Link>
          <Link to="/blog" className="text-[13px] text-pg-label2 hover:text-pg-label">Blog</Link>
          <Link to="/contact" className="text-[13px] text-pg-label2 hover:text-pg-label">Contact</Link>
          <Link to="/privacy" className="text-[13px] text-pg-label2 hover:text-pg-label">Privacy</Link>
          <Link to="/terms" className="text-[13px] text-pg-label2 hover:text-pg-label">Terms</Link>
          <Link to="/refund-policy" className="text-[13px] text-pg-label2 hover:text-pg-label">Refunds</Link>
          <SocialLinks
            className="gap-x-5"
            linkClassName="text-[13px] text-pg-label2 hover:text-pg-label"
          />
        </div>
      </div>
      <div className="text-[12.5px] text-pg-label3 mt-4.5">
        <p>© {new Date().getFullYear()} Public Germany · Operated by ROSHN GLOBAL</p>
        <a href="mailto:publicgermany@outlook.com" className="inline-block mt-1 hover:text-pg-label">publicgermany@outlook.com</a>
      </div>
    </div>
  </footer>
);

// ---------- Page ----------
const Index: React.FC = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('homepage-no-scrollbar');
    document.title = 'Study in Germany | Public Germany';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Free profile check for German public universities. Guidance for APS, applications, admission and student visa from Public Germany.');
    return () => root.classList.remove('homepage-no-scrollbar');
  }, []);
  return (
    <div className="min-h-screen bg-pg-bg text-pg-label">
      <Header />
      <main>
        <Hero />
        <Features />
        <Testimonials />
        <Process />
        <PartnerServices />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
