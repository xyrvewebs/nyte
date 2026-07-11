import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StoreImage } from "@/components/ui/store-image";
import type { PublicVendor } from "./types";

const TIER_ORDER = ["silver", "gold", "platinum", "diamond"];

function minAccessTier(eligibility: string[]): string | null {
  if (!eligibility?.length || eligibility.includes("silver")) return null;
  return TIER_ORDER.find((t) => eligibility.includes(t)) ?? null;
}

export function StoreCard({
  vendor,
  variant = "grid",
}: {
  vendor: PublicVendor;
  variant?: "grid" | "carousel";
}) {
  const isCarousel = variant === "carousel";
  const tierAccess = minAccessTier(vendor.tier_eligibility);

  return (
    <Link
      href={`/account/shop/${vendor.id}`}
      className={isCarousel ? "group block w-52 flex-shrink-0 snap-start sm:w-60" : "group block"}
    >
      <Card interactive className="h-full !p-0">
        <StoreImage
          src={vendor.photo_urls?.[0]}
          alt={vendor.name}
          aspect="store"
          className="!rounded-b-none"
          imageClassName="transition-transform duration-smooth ease-nyte group-hover:scale-[1.04]"
          overlay={
            <p className="font-display text-base leading-tight text-nyte-offwhite drop-shadow-sm">
              {vendor.name}
            </p>
          }
        />
        <div className="flex items-center justify-between px-3 py-3">
          <div className="flex items-center gap-2">
            <Badge variant="neutral" className="capitalize">
              {vendor.category}
            </Badge>
            {tierAccess && (
              <span className="rounded-chip border border-nyte-gold/35 px-2 py-0.5 text-[10px] font-medium capitalize text-nyte-gold/80">
                {tierAccess}+
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-nyte-gold/80 transition-[color,transform] duration-snap group-hover:text-nyte-gold">
            View
            <span className="transition-transform duration-smooth ease-nyte group-hover:translate-x-0.5">
              &rarr;
            </span>
          </span>
        </div>
      </Card>
    </Link>
  );
}
