import { requireRole } from "@/lib/auth/roles";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  await requireRole("member");
  return <main className="min-h-screen bg-nyte-bg">{children}</main>;
}
