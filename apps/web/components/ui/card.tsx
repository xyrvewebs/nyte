import { cn } from "@/lib/cn";

type CardTone = "default" | "notice";

const TONE_CLASSES: Record<CardTone, string> = {
  default: "border-nyte-border bg-nyte-surface",
  notice: "border-nyte-gold/30 bg-nyte-surface-raised",
};

export function Card({
  className,
  children,
  tone = "default",
  elevated = false,
  interactive = false,
}: {
  className?: string;
  children: React.ReactNode;
  tone?: CardTone;
  /** Raised surface + deeper shadow — for the one or two focal cards on a page, not every card. */
  elevated?: boolean;
  /** Hover lift + gold-tinted border, for cards that are themselves clickable/navigable. */
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-card border p-6 transition-[transform,box-shadow,border-color] duration-smooth ease-nyte",
        elevated ? "shadow-elevation-3 rounded-card-lg bg-nyte-surface-raised" : "shadow-elevation-1",
        TONE_CLASSES[tone],
        interactive &&
          "cursor-pointer hover:-translate-y-0.5 hover:border-nyte-gold/40 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_12px_30px_-12px_rgba(201,162,39,0.25)] motion-reduce:hover:translate-y-0",
        className
      )}
    >
      {children}
    </div>
  );
}
