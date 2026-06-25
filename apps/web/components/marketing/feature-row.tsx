import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";

export function FeatureRow({
  eyebrow,
  title,
  description,
  bullets,
  icon,
  badge,
  reverse = false,
  className,
}: {
  eyebrow: string;
  title: string;
  description: string;
  bullets?: string[];
  icon: ReactNode;
  badge?: string;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <Section className={cn("border-t border-nyte-border", className)}>
      <Container>
        <div
          className={cn(
            "grid grid-cols-1 items-center gap-12 lg:grid-cols-2",
            reverse && "lg:[&>*:first-child]:order-2"
          )}
        >
          <div className="flex aspect-square w-full max-w-sm items-center justify-center justify-self-center rounded-3xl border border-nyte-border bg-nyte-surface lg:justify-self-start">
            <div className="rounded-full border border-nyte-gold/40 bg-nyte-gold/10 p-8 text-nyte-gold">
              {icon}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-nyte-gold">
                {eyebrow}
              </p>
              {badge && (
                <span className="rounded-full border border-nyte-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-nyte-muted">
                  {badge}
                </span>
              )}
            </div>

            <h2 className="mt-3 font-display text-3xl text-nyte-offwhite sm:text-4xl">{title}</h2>
            <p className="mt-4 text-nyte-muted">{description}</p>

            {bullets && (
              <ul className="mt-6 space-y-3">
                {bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3 text-sm text-nyte-offwhite">
                    <span
                      aria-hidden
                      className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-nyte-gold"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
