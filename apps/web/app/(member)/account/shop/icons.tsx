type IconProps = { className?: string };

export function NightlifeIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Martini glass */}
      <path d="M4 4h16L12 13v7" />
      <path d="M9 20h6" />
    </svg>
  );
}

export function RestaurantIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Fork and knife */}
      <path d="M8 3v5a2 2 0 0 0 4 0V3" />
      <path d="M10 8v13" />
      <path d="M16 3v5c0 1.66 1.34 3 3 3" />
      <path d="M16 3c1.66 0 3 1.34 3 3v5a3 3 0 0 1-3 3v7" />
    </svg>
  );
}

export function HotelIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Bed */}
      <path d="M3 7v11" />
      <path d="M21 7v11" />
      <path d="M3 11h18" />
      <path d="M3 18h18" />
      <rect x="7" y="7" width="4" height="4" rx="1" />
    </svg>
  );
}

export function BeautyIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Scissors */}
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4L8.12 15.88" />
      <path d="M14.47 14.48L20 20" />
      <path d="M8.12 8.12L12 12" />
    </svg>
  );
}

export function TransportationIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Car */}
      <path d="M5 17H3a1 1 0 0 1-1-1v-4a1 1 0 0 1 .553-.894l4-2A1 1 0 0 1 7 9h10a1 1 0 0 1 .894.553l2 4 1 1.447V16a1 1 0 0 1-1 1h-2" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="16.5" cy="17.5" r="2.5" />
    </svg>
  );
}

export function EventsIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Ticket */}
      <path d="M2 9a3 3 0 0 0 0 6v2a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a3 3 0 0 0 0-6V7a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z" />
      <path d="M13 5v14" strokeDasharray="2 2" />
    </svg>
  );
}
