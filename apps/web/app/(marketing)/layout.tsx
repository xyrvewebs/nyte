import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getSessionUserFast } from "@/lib/auth/roles";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUserFast();

  return (
    <div className="flex min-h-screen flex-col bg-nyte-bg">
      <Header user={user ? { email: user.email ?? null } : null} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
