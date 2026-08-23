type IconProps = { className?: string };

const BASE = "h-7 w-7";

export function DrinkIcon({ className }: IconProps) {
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
      <path d="M4 4h16l-8 9z" />
      <path d="M12 13v6" />
      <path d="M8.5 19h7" />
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
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M7 3v7a2 2 0 0 0 4 0V3" />
      <path d="M9 10v11" />
      <path d="M17 3c-1.4 0-2.5 1.6-2.5 4.5S15.6 12 17 12s2.5-1.6 2.5-4.5S18.4 3 17 3z" />
      <path d="M17 12v9" />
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
      className={className ?? BASE}
      aria-hidden="true"
    >
      <path d="M3.5 19.5V8" />
      <path d="M3.5 14h17v5.5" />
      <path d="M3.5 11h7v3" />
      <circle cx="8" cy="9" r="1.2" />
      <path d="M14 14v-3.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2V14" />
    </svg>
  );
}

export function FlightIcon({ className }: IconProps) {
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
      <path d="M10.5 4.5l1.8 6.2 6.4 2.3a1 1 0 0 1 0 1.9l-6.4 2.1-1.8 6.1-1.4-.5.6-5.6-4.7-1.6a1 1 0 0 1 0-1.9l4.7-1.5-.6-5.6z" />
    </svg>
  );
}

export function CruiseIcon({ className }: IconProps) {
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
      <path d="M5 14.5l-1.5 4c2.7 1.3 5.3 2 6.5 2s3.8-.7 6.5-2c0 0 1 .3 1.5-2l-1.5-2H5z" />
      <path d="M8 14.5V5h4l3 4.5" />
      <path d="M8 8h6" />
      <path d="M12 2v2" />
    </svg>
  );
}

export function PrivateDiningIcon({ className }: IconProps) {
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
      <ellipse cx="12" cy="14" rx="8.5" ry="3.2" />
      <path d="M12 3v4M9.5 5.5h5" />
      <path d="M5.5 13.2V14M18.5 13.2V14" />
    </svg>
  );
}

export function YachtIcon({ className }: IconProps) {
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
      <path d="M4 15.5l1.5 3.5c2.2 1 4.4 1.5 6.5 1.5s4.3-.5 6.5-1.5l1.5-3.5z" />
      <path d="M12 4v11.5" />
      <path d="M12 6l6 5.5H7z" />
    </svg>
  );
}

export function TravelIcon({ className }: IconProps) {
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
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5a12 12 0 0 1 0 17M12 3.5a12 12 0 0 0 0 17" />
    </svg>
  );
}

export function TiersIcon({ className }: IconProps) {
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
      <path d="M12 4l8 4-8 4-8-4z" />
      <path d="M4 12l8 4 8-4" />
      <path d="M4 16l8 4 8-4" />
    </svg>
  );
}

export function GiftIcon({ className }: IconProps) {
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
      <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
      <path d="M3.5 13h17" />
      <path d="M12 9v11" />
      <path d="M12 9C9 9 7.5 7.8 7.5 6.3A2 2 0 0 1 11.5 5C12 6 12 7.5 12 9z" />
      <path d="M12 9c3 0 4.5-1.2 4.5-2.7A2 2 0 0 0 12.5 5c-.5 1-.5 2.5-.5 4z" />
    </svg>
  );
}

export function LoungeIcon({ className }: IconProps) {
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
      <path d="M5 12.5V8a1.5 1.5 0 0 1 3 0v3" />
      <path d="M16 12.5V8a1.5 1.5 0 0 1 3 0v3" />
      <path d="M4 12.5h16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
      <path d="M5 16.5V19M19 16.5V19" />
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
      <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z" />
      <path d="M14 6.5v11" strokeDasharray="2 2.5" />
    </svg>
  );
}

export function StorefrontIcon({ className }: IconProps) {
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
      <path d="M4 9.5L5 4h14l1 5.5" />
      <path d="M3.5 9.5a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0" />
      <path d="M5 10v9.5h14V10" />
      <path d="M10 19.5v-6h4v6" />
    </svg>
  );
}

export function ShoppingBagIcon({ className }: IconProps) {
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
      <path d="M6 8h12l1 12.5H5z" />
      <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
    </svg>
  );
}
