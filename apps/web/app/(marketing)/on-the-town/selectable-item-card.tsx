"use client";

import ExpandableEventCard from "@/components/watermelon/expandable-event-card";
import { Badge } from "@/components/ui/badge";
import { TicketIcon, StorefrontIcon, ShoppingBagIcon } from "@/components/icons/marketing-icons";
import { cn } from "@/lib/cn";
import { placeholderImageDataUri } from "@/lib/placeholder-image";
import { TYPE_LABEL, type CatalogItem } from "./data";
import { usePackage } from "./package-context";

const TYPE_ICON = {
  event: TicketIcon,
  store: StorefrontIcon,
  product: ShoppingBagIcon,
} as const;

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
      aria-hidden="true"
    >
      <path d="M2 6l2.5 2.5L10 3" />
    </svg>
  );
}

export function SelectableItemCard({ item }: { item: CatalogItem }) {
  const { isSelected, toggle } = usePackage();
  const selected = isSelected(item.id);
  const Icon = TYPE_ICON[item.type];

  return (
    <div className={cn("relative rounded-xl", selected && "ring-2 ring-nyte-gold/60")}>
      <ExpandableEventCard
        imageSrc={placeholderImageDataUri(item.photoSeed)}
        title={item.name}
        description={item.tagline}
        content={
          <div className="space-y-4">
            <p>{item.description}</p>
            <p className="text-foreground/70">{item.meta}</p>
            <div className="flex items-center justify-between pt-2">
              <span className="font-display text-lg text-primary">${item.price.toFixed(2)}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(item.id);
                }}
                className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                {selected ? "Remove from package" : "Add to package"}
              </button>
            </div>
          </div>
        }
      />

      {/* Overlay controls sit as siblings of the card's own clickable div, not
          descendants — clicks land here instead of bubbling into the card's
          onClick that opens the expand modal, no stopPropagation needed. */}
      <div className="pointer-events-none absolute left-4 top-4">
        <Badge variant="neutral" className="gap-1.5">
          <Icon className="h-3.5 w-3.5" />
          {TYPE_LABEL[item.type]}
        </Badge>
      </div>

      <div className="absolute right-4 top-4 flex items-center gap-2">
        <span className="rounded-chip border border-nyte-border bg-nyte-bg/70 px-2.5 py-1 text-xs font-medium tabular-nums text-nyte-gold backdrop-blur-sm">
          ${item.price.toFixed(0)}
        </span>
        <button
          onClick={() => toggle(item.id)}
          aria-pressed={selected}
          className={cn(
            "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-snap",
            selected
              ? "border-nyte-gold bg-nyte-gold text-black"
              : "border-nyte-border bg-nyte-bg/70 text-nyte-offwhite backdrop-blur-sm hover:border-nyte-gold hover:text-nyte-gold"
          )}
          aria-label={selected ? "Remove from package" : "Add to package"}
        >
          {selected ? <CheckIcon /> : "+"}
        </button>
      </div>
    </div>
  );
}
