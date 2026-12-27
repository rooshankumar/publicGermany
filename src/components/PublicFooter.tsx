import { Link } from 'react-router-dom';
import PgLogo from '@/components/PgLogo';
import SocialLinks from '@/components/SocialLinks';
import { getWhatsAppUrl } from '@/lib/publicLinks';

export default function PublicFooter() {
  return (
    <footer className="border-t border-pg-sep bg-pg-bg py-9">
      <div className="mx-auto max-w-[1080px] px-6">
        <PgLogo />
        <p className="mt-3 text-[13px] text-pg-label2">Your partner for German public universities.</p>
        <nav className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-[13px] text-pg-label2" aria-label="Footer navigation">
          <Link to="/about" className="hover:text-pg-label">About</Link>
          <Link to="/services" className="hover:text-pg-label">Services</Link>
          <Link to="/resources" className="hover:text-pg-label">Resources</Link>
          <Link to="/blog" className="hover:text-pg-label">Blog</Link>
          <Link to="/contact" className="hover:text-pg-label">Contact</Link>
          <Link to="/privacy" className="hover:text-pg-label">Privacy</Link>
          <Link to="/terms" className="hover:text-pg-label">Terms</Link>
          <Link to="/refund-policy" className="hover:text-pg-label">Refunds</Link>
        </nav>
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SocialLinks linkClassName="text-[13px] text-pg-label2 hover:text-pg-label" />
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noreferrer"
            className="text-[13px] font-semibold text-pg-accent hover:underline"
          >
            WhatsApp +91 7320867522
          </a>
        </div>
        <p className="mt-5 text-[12.5px] text-pg-label3">
          Nobody can promise an admission or a visa. I plan it properly and do my best.
        </p>
        <div className="mt-4 text-[12.5px] text-pg-label3">
          <p>© {new Date().getFullYear()} Public Germany · Operated by ROSHN GLOBAL</p>
          <a href="mailto:publicgermany@outlook.com" className="mt-1 inline-block hover:text-pg-label">publicgermany@outlook.com</a>
        </div>
      </div>
    </footer>
  );
}
