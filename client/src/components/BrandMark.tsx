interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Sweety's four-point droplet-inspired brand mark.
 * Evokes calm precision and the Four Moments of each day.
 */
export function BrandMark({ size = 34, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="10" fill="#1B3B2E" />
      <path
        d="M18 6.5C20.25 11.4 22.6 13.75 27.5 16C22.6 18.25 20.25 20.6 18 25.5C15.75 20.6 13.4 18.25 8.5 16C13.4 13.75 15.75 11.4 18 6.5Z"
        fill="#F8F5EE"
      />
      <circle cx="18" cy="16" r="2.2" fill="#C96852" />
      <circle cx="18" cy="29" r="1.4" fill="#A9C0B0" />
    </svg>
  );
}
