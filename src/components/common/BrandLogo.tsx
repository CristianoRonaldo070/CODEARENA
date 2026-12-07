import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="14" fill="#0F1F3D" />
        <path
          d="M32 8L52 17.5V35.5C52 46.8 43.3 53.9 32 57C20.7 53.9 12 46.8 12 35.5V17.5L32 8Z"
          fill="#162B52"
          stroke="#254C86"
          strokeWidth="2"
        />
        <path
          d="M21 26.5L15.5 32L21 37.5"
          stroke="#38BDF8"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M43 26.5L48.5 32L43 37.5"
          stroke="#38BDF8"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M35.5 22L28.5 42"
          stroke="#E2E8F0"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="32" cy="14.5" r="2.2" fill="#0EA5E9" />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
            CODE<span className="text-sky-600 dark:text-sky-400">ARENA</span>
          </span>
          <span className="text-[10px] font-medium tracking-wide text-[var(--text-tertiary)] mt-0.5">
            Learn. Visualize. Master.
          </span>
        </div>
      )}
    </div>
  );
};
