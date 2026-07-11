import { cn } from "@/lib/cn";

type StoreImageAspect = "store" | "item";

const ASPECT_CLASSES: Record<StoreImageAspect, string> = {
  store: "aspect-[4/3]",
  item: "aspect-square",
};

/**
 * Every store/item image goes through this — consistent aspect ratio,
 * rounded corners, and a bottom gradient so gold text/badges overlaid on
 * top (price, "new" flag, promo chip) stay legible regardless of what's
 * underneath. Falls back to an initial-letter tile when there's no photo
 * yet, since vendors.photo_urls/store_items have no images uploaded today.
 */
export function StoreImage({
  src,
  alt,
  aspect = "store",
  overlay,
  className,
  imageClassName,
}: {
  src?: string | null;
  alt: string;
  aspect?: StoreImageAspect;
  /** Content pinned to the bottom-left, inside the legibility gradient (e.g. a Badge). */
  overlay?: React.ReactNode;
  className?: string;
  /** Extra classes applied directly to the <img> element — used for hover zoom effects. */
  imageClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-card bg-nyte-surface-raised",
        ASPECT_CLASSES[aspect],
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className={cn("h-full w-full object-cover", imageClassName)} />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-nyte-surface-raised to-nyte-surface-overlay">
          <span className="font-display text-3xl text-nyte-gold/25">
            {alt.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
      {overlay && <div className="absolute inset-x-0 bottom-0 p-4">{overlay}</div>}
    </div>
  );
}
