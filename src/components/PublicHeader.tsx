import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import PgLogo from '@/components/PgLogo';
import FlowerThemeToggle from '@/components/FlowerThemeToggle';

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
      <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-2 px-4 sm:px-6 lg:h-[52px]">
        <Link to="/" className="flex items-center" aria-label="Public Germany home">
          <PgLogo />
        </Link>
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Public navigation">
          {PUBLIC_NAV.map((item) => (
            <Link key={item.href} to={item.href} className="text-[14px] font-medium text-pg-label2 hover:text-pg-label">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/auth" className="hidden text-[14px] font-medium text-pg-label2 hover:text-pg-label lg:inline">
            Sign in
          </Link>
          <Link
            to="/profile-check"
            className="hidden rounded-full bg-[#FF6A00] px-4 py-2 text-[13px] font-semibold text-white lg:inline-flex"
          >
            Free profile check
          </Link>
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
            <Link
              to="/auth"
              onClick={() => setOpen(false)}
              className="py-2 text-[15px] font-medium text-pg-label"
            >
              Sign in
            </Link>
            <Link
              to="/profile-check"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-[#FF6A00] px-5 py-3 text-center font-semibold text-white"
            >
              Free profile check
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
