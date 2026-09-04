import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, RatingBadge } from "@/components/ui/badge";
import { TierBadge } from "@/components/ui/tier-badge";
import { StoreImage } from "@/components/ui/store-image";
import { KpiTile } from "@/components/watermelon/kpi-tile";
import { DiscreteTabs } from "@/components/watermelon/discrete-tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/watermelon/table";
import { ConciergeIcon, ReservationIcon, RewardsIcon, DiscountIcon } from "@/components/icons/bundle-icons";

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex items-baseline gap-4">
      <h2 className="font-display text-xl text-nyte-offwhite">{title}</h2>
      <div className="h-px flex-1 bg-gradient-to-r from-nyte-gold/30 to-transparent" />
      <p className="hidden text-xs text-nyte-muted sm:block">{description}</p>
    </div>
  );
}

const SURFACES = [
  { name: "bg", className: "bg-nyte-bg", label: "Page" },
  { name: "surface", className: "bg-nyte-surface", label: "Card" },
  { name: "surface-raised", className: "bg-nyte-surface-raised", label: "Focal card" },
  { name: "surface-overlay", className: "bg-nyte-surface-overlay", label: "Modal / overlay" },
];

const SPACING = [4, 8, 12, 16, 24, 32, 48, 64];

const RADII = [
  { name: "chip", className: "rounded-chip", label: "Pills / badges / buttons" },
  { name: "card", className: "rounded-card", label: "Standard card" },
  { name: "card-lg", className: "rounded-card-lg", label: "Elevated / focal card" },
];

const FIXTURE_ORDERS = [
  { id: "ORD-1042", customer: "Maya Chen", status: "Fulfilled" as const, amount: "$128.00" },
  { id: "ORD-1041", customer: "Noah Grant", status: "Preparing" as const, amount: "$64.00" },
  { id: "ORD-1039", customer: "Amara Lewis", status: "Fulfilled" as const, amount: "$220.00" },
];

export default function StyleguidePage() {
  return (
    <Container className="py-20">
      <div className="nyte-glow-bg animate-fade-up">
        <p className="text-xs uppercase tracking-wider text-nyte-gold">Internal — not a product page</p>
        <h1 className="mt-3 font-display text-4xl text-nyte-offwhite">Storefront visual language</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-nyte-muted">
          Tokens and primitives for the marketplace, before any page is touched. Near-black layered
          surfaces, metallic gold accents, Cinzel for titles, Inter for body, generous spacing,
          subtle motion.
        </p>
      </div>

      <div className="mt-20 space-y-20">
        {/* Color & surfaces */}
        <section>
          <SectionHeader
            title="Surfaces & elevation"
            description="bg → card → raised → overlay"
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            {SURFACES.map((s) => (
              <div key={s.name}>
                <div
                  className={`h-24 rounded-card border border-nyte-border ${s.className}`}
                />
                <p className="mt-2 text-xs text-nyte-offwhite">{s.name}</p>
                <p className="text-xs text-nyte-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Spacing scale */}
        <section>
          <SectionHeader title="Spacing" description="8pt-aligned, Tailwind's stock scale" />
          <div className="mt-8 space-y-3">
            {SPACING.map((px) => (
              <div key={px} className="flex items-center gap-4">
                <span className="w-12 shrink-0 text-xs text-nyte-muted">{px}px</span>
                <div className="h-3 rounded-sm bg-nyte-gold/60" style={{ width: `${px * 3}px` }} />
              </div>
            ))}
          </div>
        </section>

        {/* Elevation shadows */}
        <section>
          <SectionHeader title="Elevation shadows" description="shadow-elevation-1 / 2 / 3" />
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {/* Each full class name is spelled out literally — Tailwind's
                scanner only picks up classes that appear verbatim in
                source, not ones built via template-literal interpolation
                (caught this exact mistake earlier this session). */}
            <div className="flex h-28 items-center justify-center rounded-card-lg bg-nyte-surface-raised shadow-elevation-1">
              <span className="text-xs text-nyte-muted">shadow-elevation-1</span>
            </div>
            <div className="flex h-28 items-center justify-center rounded-card-lg bg-nyte-surface-raised shadow-elevation-2">
              <span className="text-xs text-nyte-muted">shadow-elevation-2</span>
            </div>
            <div className="flex h-28 items-center justify-center rounded-card-lg bg-nyte-surface-raised shadow-elevation-3">
              <span className="text-xs text-nyte-muted">shadow-elevation-3</span>
            </div>
          </div>
        </section>

        {/* Radius system */}
        <section>
          <SectionHeader title="Radius" description="chip / card / card-lg" />
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {RADII.map((r) => (
              <div key={r.name}>
                <div className={`h-20 border border-nyte-gold/40 bg-nyte-gold/10 ${r.className}`} />
                <p className="mt-2 text-xs text-nyte-offwhite">{r.name}</p>
                <p className="text-xs text-nyte-muted">{r.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Gold-on-dark states */}
        <section>
          <SectionHeader
            title="Gold-on-dark states"
            description="default / hover / active / disabled — hover the real button"
          />
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Button>Real button — try it</Button>
            <Button disabled>Disabled</Button>
            <div className="flex items-center gap-3">
              <span className="rounded-chip bg-nyte-gold px-6 py-3 text-sm font-medium text-black">
                Default
              </span>
              <span className="rounded-chip bg-nyte-gold-soft px-6 py-3 text-sm font-medium text-black">
                Hover
              </span>
              <span className="scale-[0.98] rounded-chip bg-nyte-gold-muted px-6 py-3 text-sm font-medium text-black">
                Active
              </span>
              <span className="rounded-chip bg-nyte-gold px-6 py-3 text-sm font-medium text-black opacity-50">
                Disabled
              </span>
            </div>
          </div>
        </section>

        {/* Chips / badges */}
        <section>
          <SectionHeader title="Chips & badges" description="tier / promo / new / rating" />
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <TierBadge tier="silver" />
            <TierBadge tier="gold" />
            <TierBadge tier="platinum" />
            <TierBadge tier="diamond" />
            <Badge variant="promo">20% off</Badge>
            <Badge variant="new">New</Badge>
            <RatingBadge value={4.8} />
          </div>
        </section>

        {/* Motion spec */}
        <section>
          <SectionHeader title="Motion" description="150–250ms, ease-out, hover lift + press scale" />
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Card interactive className="w-48">
              <p className="text-sm text-nyte-offwhite">Hover this card</p>
              <p className="mt-1 text-xs text-nyte-muted">Lift + gold border, 200ms</p>
            </Card>
            <div className="w-48 cursor-pointer rounded-card border border-nyte-border bg-nyte-surface p-5 transition-transform duration-smooth ease-nyte hover:-translate-y-1">
              <p className="text-sm text-nyte-offwhite">duration-smooth + ease-nyte</p>
              <p className="mt-1 text-xs text-nyte-muted">Hover for the custom ease curve</p>
            </div>
            <Button size="lg">Press this button</Button>
            <p className="max-w-xs text-xs leading-relaxed text-nyte-muted">
              duration-snap (150ms) for press feedback, duration-smooth (250ms) for hover/lift,
              ease-nyte for anything that should feel premium rather than mechanical. Never
              longer than 250ms — motion should read as responsive, not decorative.
            </p>
          </div>
        </section>

        {/* Image treatment */}
        <section>
          <SectionHeader
            title="Image treatment"
            description="store (4:3) / item (1:1), rounded, bottom gradient"
          />
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div>
              <StoreImage
                alt="Bistro Marchand"
                aspect="store"
                overlay={<Badge variant="promo">20% off</Badge>}
              />
              <p className="mt-2 text-xs text-nyte-muted">store, no photo yet — placeholder + badge</p>
            </div>
            <div>
              <StoreImage
                alt="Duck Confit"
                aspect="item"
                overlay={<Badge variant="new">New</Badge>}
              />
              <p className="mt-2 text-xs text-nyte-muted">item, square</p>
            </div>
            <div>
              <StoreImage alt="Halcyon Hotel" aspect="store" overlay={<RatingBadge value={4.9} />} />
              <p className="mt-2 text-xs text-nyte-muted">store with a rating overlay</p>
            </div>
          </div>
        </section>

        {/* Dashboard primitives — new, not yet wired into any real page */}
        <section>
          <SectionHeader
            title="Dashboard primitives"
            description="Table / Tabs / KPI tile — modeling the member/vendor/admin revamp"
          />
          <p className="mt-2 text-xs text-nyte-muted">
            Fixture data only — proving these render and behave correctly before they get wired
            into the real (gated) dashboards, which can&apos;t be visually tested until Supabase
            reconnects.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiTile
              icon={<ReservationIcon className="h-5 w-5" />}
              value="128"
              label="Redemptions (30d)"
              trend={{ direction: "up", value: "12%" }}
            />
            <KpiTile
              icon={<DiscountIcon className="h-5 w-5" />}
              value="$4,280"
              label="Drawdown"
              trend={{ direction: "down", value: "4%" }}
            />
            <KpiTile icon={<RewardsIcon className="h-5 w-5" />} value="342" label="Unique visitors" />
            <KpiTile icon={<ConciergeIcon className="h-5 w-5" />} value="87" label="Repeat visitors" />
          </div>

          <div className="mt-10">
            <DiscreteTabs
              tabs={[
                { id: "open", label: "Open", icon: <span className="text-lg">●</span>, activeColor: "text-nyte-gold" },
                { id: "resolved", label: "Resolved", icon: <span className="text-lg">✓</span>, activeColor: "text-nyte-gold" },
                { id: "all", label: "All", icon: <span className="text-lg">≡</span>, activeColor: "text-nyte-gold" },
              ]}
            />
          </div>

          <div className="mt-10 overflow-hidden rounded-card-lg border border-nyte-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {FIXTURE_ORDERS.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === "Fulfilled" ? "promo" : "neutral"}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{order.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>Total</TableCell>
                  <TableCell className="text-right font-semibold">$412.00</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>

          <p className="mt-4 text-xs text-nyte-muted">
            The breadcrumb step-trail, the morphing accordion, and the expandable card are already
            proven live on /on-the-town and the home page&apos;s city strip.
          </p>
        </section>
      </div>
    </Container>
  );
}
