import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "text-center" : "text-left", className)}>
      {eyebrow && (
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-nyte-gold">{eyebrow}</p>
      )}
      <h2 className="mt-3 font-display text-3xl text-nyte-offwhite sm:text-4xl">{title}</h2>
      <div
        aria-hidden
        className={cn(
          "mt-5 h-px w-16 bg-gradient-to-r from-transparent via-nyte-gold/60 to-transparent",
          align === "center" && "mx-auto"
        )}
      />
      {description && (
        <p
          className={cn(
            "mt-5 text-nyte-muted",
            align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
