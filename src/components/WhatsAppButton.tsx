import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getWhatsAppUrl } from '@/lib/publicLinks';

type Props = {
  className?: string;
  label?: string;
  fixed?: boolean;
  message?: string;
};

export function WhatsAppButton({
  className,
  label = 'Free profile check on WhatsApp',
  fixed = false,
  message,
}: Props) {
  return (
    <a
      href={getWhatsAppUrl(message)}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6A00] px-5 py-3 font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5',
        fixed && 'fixed bottom-[calc(env(safe-area-inset-bottom)+16px)] right-4 z-[70] md:hidden',
        className,
      )}
      aria-label={label}
    >
      <MessageCircle className="h-5 w-5" />
      {label}
    </a>
  );
}
