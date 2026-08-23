// Deterministic, on-brand placeholder art — a dark surface with a soft gold
// glow, seeded so the same string always produces the same look. Encoded as
// a `data:` URI so it renders under the site's CSP (`img-src 'self' data:
// blob:`) with no external request and no config change, unlike a remote
// photo host (e.g. picsum.photos), which that CSP blocks outright.
function seedHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function placeholderImageDataUri(seed: string, width = 640, height = 420): string {
  const hash = seedHash(seed);
  const cx = 20 + (hash % 60);
  const cy = 10 + ((hash >> 8) % 30);
  const angle = (hash >> 16) % 180;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <radialGradient id="g" cx="${cx}%" cy="${cy}%" r="75%">
        <stop offset="0%" stop-color="#C9A227" stop-opacity="0.35"/>
        <stop offset="45%" stop-color="#C9A227" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#0A0908" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="#13110F"/>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    <g transform="rotate(${angle} ${width / 2} ${height / 2})" opacity="0.08" stroke="#C9A227" stroke-width="1">
      <line x1="0" y1="${height * 0.3}" x2="${width}" y2="${height * 0.3}"/>
      <line x1="0" y1="${height * 0.62}" x2="${width}" y2="${height * 0.62}"/>
    </g>
  </svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
