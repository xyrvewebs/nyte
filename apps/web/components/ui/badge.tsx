import { cn } from "@/lib/cn";

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-nyte-gold/40 bg-nyte-gold/10",
        "px-3 py-1 text-xs font-medium uppercase tracking-wider text-nyte-gold",
        className
      )}
    >
      {children}
    </span>
  );
}
