import { requireSession } from "@/lib/auth/roles";

// Any signed-in member can reach /vendor — the page itself decides what to
// show (onboarding form for someone with no vendor yet, the dashboard for
// an owner, or the reduced view for staff). There's no role to gate on
// before onboarding exists, since create-vendor is what grants the
// 'vendor' role in the first place.
export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return <main className="min-h-screen bg-nyte-bg">{children}</main>;
}
