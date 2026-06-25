import type { Metadata } from "next";
import { cinzel, inter } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "NYTE — Night on the Town",
  description: "Premium-lifestyle membership and concierge platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${inter.variable}`}>
      <body className="bg-nyte-bg font-sans text-nyte-offwhite antialiased">{children}</body>
    </html>
  );
}
