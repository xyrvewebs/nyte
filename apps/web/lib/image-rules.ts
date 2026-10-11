// Creative-asset requirements from the vendor launch checklist / merchant
// onboarding form. Checked in the browser before upload; the vendor-photos
// bucket (migration 0068) separately enforces PNG/JPEG and 10 MB.
// ponytail: dimensions/transparency are client-side only — a vendor who
// bypasses the dashboard gets an off-spec image, which admin review catches.

export type AssetKind = "logo" | "hero" | "gallery";

export type ImageInfo = {
  type: string;
  size: number;
  width: number;
  height: number;
  hasTransparency: boolean;
};

export const MAX_BYTES = 10 * 1024 * 1024;

export const ASSET_RULES: Record<AssetKind, { label: string; hint: string; types: string[] }> = {
  logo: { label: "Logo", hint: "Transparent PNG, at least 512×512px", types: ["image/png"] },
  hero: {
    label: "Hero image",
    hint: "16:9 landscape photo, at least 1920×1080px, no text or graphic overlays",
    types: ["image/png", "image/jpeg"],
  },
  gallery: { label: "Gallery", hint: "Up to 4 JPEG/PNG photos, at least 1280×720px", types: ["image/png", "image/jpeg"] },
};

/** Returns a human-readable problem, or null if the image meets the spec. */
export function imageProblem(kind: AssetKind, img: ImageInfo): string | null {
  const rule = ASSET_RULES[kind];
  if (!rule.types.includes(img.type)) {
    return kind === "logo" ? "Logo must be a PNG file." : "Photos must be JPEG or PNG files.";
  }
  if (img.size > MAX_BYTES) return "File is over 10 MB.";

  const dims = `${img.width}×${img.height}px`;
  if (kind === "logo") {
    if (img.width < 512 || img.height < 512) return `Logo must be at least 512×512px (this one is ${dims}).`;
    if (!img.hasTransparency) return "Logo needs a transparent background.";
  }
  if (kind === "hero") {
    if (img.width < 1920 || img.height < 1080) return `Hero image must be at least 1920×1080px (this one is ${dims}).`;
    if (Math.abs(img.width / img.height - 16 / 9) > (16 / 9) * 0.01) return `Hero image must be 16:9 landscape (this one is ${dims}).`;
  }
  if (kind === "gallery" && (img.width < 1280 || img.height < 720)) {
    return `Gallery photos must be at least 1280×720px (this one is ${dims}).`;
  }
  return null;
}

/** Browser-only: decodes the file to read its size and (PNG) transparency. */
export async function readImageInfo(file: File): Promise<ImageInfo> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  let hasTransparency = false;
  if (file.type === "image/png") {
    // Scan a downscaled copy — enough to find a transparent background.
    const scale = Math.min(1, 512 / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const ctx = new OffscreenCanvas(w, h).getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) {
        hasTransparency = true;
        break;
      }
    }
  }
  bitmap.close();
  return { type: file.type, size: file.size, width, height, hasTransparency };
}
