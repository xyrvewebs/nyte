import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/watermelon/breadcrumb";

const STEPS = [
  { href: "/on-the-town", label: "Browse" },
  { href: "/on-the-town/cart", label: "Package" },
  { href: "/on-the-town/checkout", label: "Checkout" },
] as const;

export function FlowSteps({ current }: { current: (typeof STEPS)[number]["href"] }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {STEPS.map((step, i) => (
          <span key={step.href} className="contents">
            <BreadcrumbItem>
              {step.href === current ? (
                <BreadcrumbPage className="text-nyte-gold">{step.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={step.href}>{step.label}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {i < STEPS.length - 1 && <BreadcrumbSeparator />}
          </span>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
