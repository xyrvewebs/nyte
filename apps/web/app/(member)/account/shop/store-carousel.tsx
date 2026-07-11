import Link from "next/link";
import { StoreCard } from "./store-card";
import type { PublicVendor } from "./types";

export function StoreCarousel({
  title,
  vendors,
  seeAllHref,
  badge,
}: {
  title: string;
  vendors: PublicVendor[];
  seeAllHref?: string;
  /** Optional chip rendered next to the section title (e.g. "NEW", "EXCLUSIVE"). */
  badge?: React.ReactNode;
}) {
  if (vendors.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-baseline gap-3 px-4 sm:px-8">
        <h2 className="font-display text-xl text-nyte-offwhite sm:text-2xl">{title}</h2>
        {badge}
        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="ml-auto text-xs font-medium text-nyte-gold/70 transition-[color,opacity] duration-snap hover:text-nyte-gold"
          >
            See all &rarr;
          </Link>
        )}
      </div>

      {/* Left-pad aligns first card with page chrome; right overflow visible
          so the next card peeks in, hinting there is more to scroll. */}
      <div className="flex gap-4 overflow-x-auto px-4 pb-4 pt-1 snap-x snap-proximity sm:px-8 hide-scrollbar">
        {vendors.map((vendor) => (
          <StoreCard key={vendor.id} vendor={vendor} variant="carousel" />
        ))}
        {/* Trailing spacer prevents last card from sitting flush at the edge */}
        <div className="w-4 flex-shrink-0 sm:w-8" aria-hidden="true" />
      </div>
    </section>
  );
}
