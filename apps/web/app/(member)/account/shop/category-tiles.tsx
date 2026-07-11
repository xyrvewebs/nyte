import { cn } from "@/lib/cn";
import {
  NightlifeIcon,
  RestaurantIcon,
  HotelIcon,
  BeautyIcon,
  TransportationIcon,
  EventsIcon,
} from "./icons";

const TILES = [
  {
    key: "nightlife",
    label: "Nightlife",
    Icon: NightlifeIcon,
    photo: "https://picsum.photos/seed/nyte-nightclub-lounge/400/267",
  },
  {
    key: "restaurant",
    label: "Restaurants",
    Icon: RestaurantIcon,
    photo: "https://picsum.photos/seed/nyte-fine-dining-candlelight/400/267",
  },
  {
    key: "hotel",
    label: "Hotels",
    Icon: HotelIcon,
    photo: "https://picsum.photos/seed/nyte-hotel-lobby-grand/400/267",
  },
  {
    key: "beauty",
    label: "Beauty",
    Icon: BeautyIcon,
    photo: "https://picsum.photos/seed/nyte-beauty-studio-modern/400/267",
  },
  {
    key: "transportation",
    label: "Transport",
    Icon: TransportationIcon,
    photo: "https://picsum.photos/seed/nyte-luxury-sedan-night/400/267",
  },
  {
    key: "events",
    label: "Events",
    Icon: EventsIcon,
    photo: "https://picsum.photos/seed/nyte-concert-crowd-stage/400/267",
  },
] as const;

export function CategoryTiles({
  categoryCounts,
  activeCategory,
  onSelect,
}: {
  categoryCounts: Record<string, number>;
  activeCategory: string | null;
  onSelect: (cat: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {TILES.map(({ key, label, Icon, photo }, i) => {
        const count = categoryCounts[key] ?? 0;
        const isActive = activeCategory === key;
        return (
          <button
            key={key}
            onClick={() => onSelect(key)}
            aria-pressed={isActive}
            className={cn(
              "group relative cursor-pointer overflow-hidden rounded-card-lg",
              "animate-fade-up aspect-[4/3]",
              "border transition-[border-color,box-shadow] duration-smooth ease-nyte",
              isActive
                ? "border-nyte-gold/70 shadow-gold"
                : "border-nyte-border/50 hover:border-nyte-gold/40"
            )}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            {/* Background photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              aria-hidden="true"
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-[filter,transform] duration-smooth ease-nyte",
                isActive
                  ? "brightness-75 scale-[1.03]"
                  : "brightness-[0.6] group-hover:brightness-75 group-hover:scale-[1.03]"
              )}
            />

            {/* Active gold tint */}
            {isActive && (
              <div className="pointer-events-none absolute inset-0 bg-nyte-gold/15" />
            )}

            {/* Dark gradient — heavier at bottom for text legibility */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-between p-3">
              {/* Top: venue count */}
              {count > 0 && (
                <div className="self-end">
                  <span className="rounded-chip bg-black/50 px-2 py-0.5 text-[10px] text-white/65 backdrop-blur-sm tabular-nums">
                    {count}
                  </span>
                </div>
              )}

              {/* Bottom: label + icon */}
              <div className="flex items-end justify-between gap-1">
                <p
                  className={cn(
                    "text-[13px] font-medium leading-tight transition-colors duration-snap",
                    isActive ? "text-nyte-gold" : "text-nyte-offwhite"
                  )}
                >
                  {label}
                </p>
                <Icon
                  className={cn(
                    "h-4 w-4 flex-shrink-0 transition-colors duration-snap",
                    isActive
                      ? "text-nyte-gold"
                      : "text-white/55 group-hover:text-white/85"
                  )}
                />
              </div>
            </div>

            {/* Active inset ring */}
            {isActive && (
              <div className="pointer-events-none absolute inset-0 rounded-card-lg ring-1 ring-inset ring-nyte-gold/50" />
            )}
          </button>
        );
      })}
    </div>
  );
}
