import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export function NoticeCard({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card tone="notice" className={className}>
      <h3 className="font-display text-lg text-nyte-offwhite">{title}</h3>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-nyte-muted">{children}</div>
    </Card>
  );
}
