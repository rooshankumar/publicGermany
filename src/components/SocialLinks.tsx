import { Facebook, Instagram, Linkedin, Search, Send } from 'lucide-react';

type Props = {
  className?: string;
  linkClassName?: string;
};

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/publicgermany/',
    icon: <Instagram className="h-4 w-4" aria-hidden="true" />,
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/publicgermany',
    icon: <Facebook className="h-4 w-4" aria-hidden="true" />,
  },
  {
    name: 'Telegram',
    href: 'https://t.me/publicgermany',
    icon: <Send className="h-4 w-4" aria-hidden="true" />,
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/groups/17793029',
    icon: <Linkedin className="h-4 w-4" aria-hidden="true" />,
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@publicgermany',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    ),
  },
  {
    name: 'Find us on Google',
    href: 'https://g.page/r/CeMMmeYIiWS7ECE',
    icon: <Search className="h-4 w-4" aria-hidden="true" />,
  },
];

export default function SocialLinks({ className = '', linkClassName = '' }: Props) {
  return (
    <nav aria-label="Social media" className={`flex flex-wrap items-center gap-x-5 gap-y-3 ${className}`}>
      {SOCIAL_LINKS.map(({ name, href, icon }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 hover:underline ${linkClassName}`}
        >
          {icon}
          {name}
        </a>
      ))}
    </nav>
  );
}
