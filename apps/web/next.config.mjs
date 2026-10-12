// 'unsafe-eval' is only needed for webpack's dev-mode Hot Module Reload —
// next build/start (production) doesn't need it, so it's dropped there.
const scriptSrc =
  process.env.NODE_ENV === "production"
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

const csp = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  // Vendor photos live in Supabase Storage; picsum backs seed/placeholder
  // images (it redirects to fastly.picsum.photos).
  "img-src 'self' data: blob: https://*.supabase.co https://picsum.photos https://fastly.picsum.photos",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@nyte/shared", "@nyte/supabase-client"],
  // Nothing uses next/image, so switch off the /_next/image optimizer: it's
  // the attack surface for GHSA-2xp9-vwfh-vxw4 (critical, unfixed in Next 14)
  // and two image-optimizer DoS advisories. Revisit after the Next 15 upgrade.
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // camera=(self): the vendor QR scanner (/vendor/redeem) needs it.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
