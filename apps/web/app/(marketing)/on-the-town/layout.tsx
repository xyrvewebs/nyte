import { PackageProvider } from "./package-context";

export default function OnTheTownLayout({ children }: { children: React.ReactNode }) {
  return <PackageProvider>{children}</PackageProvider>;
}
