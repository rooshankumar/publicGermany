import { useTheme } from '@/hooks/useTheme';

type Props = {
  className?: string;
};

export default function FlowerThemeToggle({ className = '' }: Props) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`group relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${className}`}
      aria-label={isDark ? 'Dark mode on. Turn dark mode off.' : 'Dark mode off. Turn dark mode on.'}
      aria-pressed={isDark}
    >
      <img
        src="/flower.png"
        alt=""
        aria-hidden="true"
        className="h-9 w-9 animate-[spin_60s_linear_infinite] object-contain motion-reduce:animate-none"
      />
      <span className="absolute -bottom-3 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[8px] font-medium text-pg-label2 max-md:block">
        {isDark ? 'Light mode' : 'Dark mode'}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute right-0 top-[calc(100%+8px)] z-[80] w-max max-w-[220px] translate-y-1 rounded-xl bg-pg-label px-3 py-2 text-left text-xs text-pg-bg opacity-0 shadow-lg transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      >
        Dark mode is {isDark ? 'on' : 'off'} - click to turn {isDark ? 'off' : 'on'}
      </span>
    </button>
  );
}
