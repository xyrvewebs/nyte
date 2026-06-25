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
}: {
  className?: string;
  children: React.ReactNode;
  tone?: CardTone;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-6",
        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </div>
  );
}
