import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import PgLogo from '@/components/PgLogo';
import FlowerThemeToggle from '@/components/FlowerThemeToggle';
import { getWhatsAppUrl } from '@/lib/publicLinks';

const PUBLIC_NAV = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Resources', href: '/resources' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-pg-sep bg-pg-bg/95 backdrop-blur">
      <div className="mx-auto flex h-[52px] max-w-[1080px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center" aria-label="Public Germany home">
          <PgLogo />
        </Link>
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Public navigation">
          {PUBLIC_NAV.map((item) => (
            <Link key={item.href} to={item.href} className="text-[14px] font-medium text-pg-label2 hover:text-pg-label">
              {item.label}
            </Link>
          ))}
          <Link
            to="/auth"
            onClick={() => setOpen(false)}
            className="py-2 text-[15px] font-medium text-pg-label sm:hidden"
          >
            Sign in
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/auth" className="hidden text-[14px] font-medium text-pg-label2 hover:text-pg-label sm:inline">
            Sign in
          </Link>
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full bg-[#FF6A00] px-4 py-2 text-[13px] font-semibold text-white sm:inline-flex"
          >
            Free profile check
          </a>
          <FlowerThemeToggle />
          <button
            type="button"
            className="p-1.5 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-pg-sep bg-pg-bg px-6 py-4 lg:hidden" aria-label="Mobile public navigation">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-1">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setOpen(false)}
                className="py-2 text-[15px] font-medium text-pg-label"
              >
                {item.label}
              </Link>
            ))}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-[#FF6A00] px-5 py-3 text-center font-semibold text-white"
            >
              Free profile check on WhatsApp
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
