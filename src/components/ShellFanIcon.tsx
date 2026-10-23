import { useId } from 'react';

interface ShellFanIconProps {
  className?: string;
}

/** Scallop seashell with a scalloped fan and radiating ribs, in a warm yellow gradient. */
export default function ShellFanIcon({ className }: ShellFanIconProps) {
  const gradientId = `shell-${useId().replace(/:/g, '')}`;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke={`url(#${gradientId})`}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="3"
          y1="3"
          x2="21"
          y2="21"
        >
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="50%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#f43f5e" />
        </linearGradient>
      </defs>
      <path d="M9 19 3 13a2.5 2.5 0 0 1-.3-4 2.5 2.5 0 0 1 2-3.5A2.5 2.5 0 0 1 8.5 3a2.5 2.5 0 0 1 7 0 2.5 2.5 0 0 1 3.8 2.5 2.5 2.5 0 0 1 2 3.5 2.5 2.5 0 0 1-.3 4l-6 6" />
      <path d="M9 19 7 21h10l-2-2M12 19V3M10 19 5 7M14 19l5-12M11 19 8.5 4M13 19l2.5-15M9 19l-6-8M15 19l6-8" />
    </svg>
  );
}
