type IconProps = { className?: string };

const BASE = "h-7 w-7";

export function ConciergeIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M4 18h16" />
      <path d="M6 18a6 6 0 1 1 12 0" />
      <path d="M12 6v2" />
      <circle cx="12" cy="4" r="1.1" />
    </svg>
  );
}

export function ReservationIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? BASE}
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      <path d="M9 14.5l2 2 4-4" />
    </svg>
  );
}

export function TicketIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M3 9.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a1.5 1.5 0 0 0 0 3v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a1.5 1.5 0 0 0 0-3z" />
      <path d="M14 7.5v9" strokeDasharray="2 2.2" />
    </svg>
  );
}

export function TransportIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M4 16l1.2-5.2A2 2 0 0 1 7.15 9.2h9.7a2 2 0 0 1 1.95 1.6L20 16" />
      <path d="M3 16h18v2a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-.5h-12V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <circle cx="7.5" cy="16" r="1.3" />
      <circle cx="16.5" cy="16" r="1.3" />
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
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M12 3.5l1.4 5.1L18.5 10l-5.1 1.4L12 16.5l-1.4-5.1L5.5 10l5.1-1.4z" />
      <path d="M18.5 16.5v3M17 18h3" />
    </svg>
  );
}

export function RewardsIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? BASE}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.25" />
      <circle cx="12" cy="12" r="5.25" />
      <path d="M12 9v6M10 10.5h3.2a1.3 1.3 0 0 1 0 2.6H10" />
    </svg>
  );
}

export function DiscountIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M4 12.3V6a2 2 0 0 1 2-2h6.3a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8l-6.3 6.3a2 2 0 0 1-2.8 0l-7-7A2 2 0 0 1 4 12.3z" />
      <circle cx="8.3" cy="8.3" r="1.25" />
    </svg>
  );
}
