import React from 'react';

/** Circular Public Germany brand mark used across signed-in and public surfaces. */
export const PgLogoMark: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src="/logo-circle.png"
    alt=""
    aria-hidden="true"
    className={`h-9 w-9 rounded-full object-cover ${className || ''}`}
  />
);

/** Full logo (mark + wordmark) for headers and footers. */
const PgLogo: React.FC<{ label?: string; className?: string }> = ({
  label = 'Public Germany',
  className,
}) => (
  <span className={`inline-flex items-center gap-2 text-pg-label ${className || ''}`}>
    <PgLogoMark />
    <span className="flex flex-col items-start text-left leading-tight">
      <span className="inline-flex items-center gap-1 text-[15px] font-bold">
        {label}
        <img src="/verification-tick.png" alt="Verified" className="h-4 w-4 object-contain" />
      </span>
      <span className="text-[11px] font-normal text-pg-label2">@publicgermany</span>
    </span>
  </span>
);

export default PgLogo;
