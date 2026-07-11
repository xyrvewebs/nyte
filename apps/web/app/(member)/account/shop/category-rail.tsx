"use client";

import { VENDOR_CATEGORIES } from "@nyte/shared";
import { cn } from "@/lib/cn";
import {
  NightlifeIcon,
  RestaurantIcon,
  HotelIcon,
  BeautyIcon,
  TransportationIcon,
  EventsIcon,
} from "./icons";

const CATEGORY_META: Record<
  string,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  nightlife:      { label: "Nightlife",   Icon: NightlifeIcon      },
  restaurant:     { label: "Restaurants", Icon: RestaurantIcon     },
  hotel:          { label: "Hotels",      Icon: HotelIcon          },
  beauty:         { label: "Beauty",      Icon: BeautyIcon         },
  transportation: { label: "Transport",   Icon: TransportationIcon },
  events:         { label: "Events",      Icon: EventsIcon         },
};

const chipBase =
  "group inline-flex flex-shrink-0 snap-start items-center gap-2 rounded-chip border px-4 py-2 text-xs font-medium transition-[border-color,color,background-color] duration-snap ease-nyte cursor-pointer";
const chipIdle =
  "border-nyte-border bg-nyte-surface text-nyte-muted hover:border-nyte-gold/40 hover:bg-nyte-surface-raised hover:text-nyte-gold";
const chipActive = "border-nyte-gold/50 bg-nyte-gold/10 text-nyte-gold";

export function CategoryRail({
  activeCategory,
  onSelect,
}: {
  activeCategory: string | null;
  onSelect: (cat: string | null) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-3 sm:px-8 snap-x hide-scrollbar">
      <button
        onClick={() => onSelect(null)}
        className={cn(chipBase, activeCategory === null ? chipActive : chipIdle)}
      >
        All
      </button>

      {VENDOR_CATEGORIES.map((cat) => {
        const meta = CATEGORY_META[cat];
        if (!meta) return null;
        const { label, Icon } = meta;
        const isActive = activeCategory === cat;
        return (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={cn(chipBase, isActive ? chipActive : chipIdle)}
          >
            <Icon
              className={cn(
                "h-3.5 w-3.5 transition-colors duration-snap",
                isActive ? "text-nyte-gold" : "group-hover:text-nyte-gold"
              )}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
