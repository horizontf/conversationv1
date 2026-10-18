interface ShellFanIconProps {
  className?: string;
}

/**
 * Scallop shell — a fan of radiating ribs crowned by a small hinge nub,
 * drawn so it reads as a polished token/coin at small sizes.
 */
export default function ShellFanIcon({ className }: ShellFanIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* shell body: a fan that flattens at the bottom hinge */}
      <path d="M12 21c-5.2 0-8.7-3.9-8.7-8.3C3.3 6.4 7.1 3 12 3s8.7 3.4 8.7 9.7c0 4.4-3.5 8.3-8.7 8.3z" />
      {/* hinge ears at the base */}
      <path d="M9.2 21l-1.7 1.4M14.8 21l1.7 1.4" />
      {/* central rib */}
      <path d="M12 21V3.2" />
      {/* radiating ribs, symmetric */}
      <path d="M12 21 6.4 5" />
      <path d="M12 21 17.6 5" />
      <path d="M12 21 8.4 3.8" />
      <path d="M12 21 15.6 3.8" />
      <path d="M12 21 10.3 3.3" />
      <path d="M12 21 13.7 3.3" />
      {/* top edge arc — the little wings where ribs meet the rim */}
      <path d="M7 4.8c1.6-1.1 3.2-1.7 5-1.7s3.4 0.6 5 1.7" />
    </svg>
  );
}
