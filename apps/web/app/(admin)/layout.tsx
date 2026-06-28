import { requireRole } from "@/lib/auth/roles";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  return <main className="min-h-screen bg-nyte-bg">{children}</main>;
}
