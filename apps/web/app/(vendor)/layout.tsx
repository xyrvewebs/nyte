import { redirect } from "next/navigation";
import { getSessionUser, getUserRoles } from "@/lib/auth/roles";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");

  const roles = await getUserRoles(user.id);
  if (!roles.includes("vendor") && !roles.includes("vendor_staff")) redirect("/403");

  return <main className="min-h-screen bg-gray-50">{children}</main>;
}
