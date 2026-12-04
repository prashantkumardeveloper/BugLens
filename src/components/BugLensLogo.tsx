import React from 'react';
import { SITE_CONFIG } from '@/config/site';

interface BugLensLogoProps {
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BugLensLogo({
  showTagline = false,
  size = 'md',
}: BugLensLogoProps) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;
  const textClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="buglensGrad" x1="0" y1="0" x2="40" y2="40">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#buglensGrad)" />
        <circle
          cx="18"
          cy="18"
          r="8"
          stroke="white"
          strokeWidth="2.4"
          fill="rgba(6,9,19,0.25)"
        />
        <path
          d="M24 24L31 31"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="3" fill="#38BDF8" />
      </svg>
      <div className="flex flex-col leading-tight">
        <span className={`font-bold tracking-tight ${textClass}`}>
          {SITE_CONFIG.name}
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {SITE_CONFIG.tagline}
          </span>
        )}
      </div>
    </div>
  );
}
