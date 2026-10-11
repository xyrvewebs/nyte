"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient, DEMO_NOTICE } from "@/lib/demo/client";
import { ASSET_RULES, imageProblem, readImageInfo, type AssetKind } from "@/lib/image-rules";

const MAX_GALLERY = 4;

/**
 * Logo + hero + gallery, per the vendor launch checklist. Storage model:
 * logo_url, and photo_urls = [hero, ...gallery] (photo_urls[0] is what the
 * member store page shows as its hero).
 */
export function PhotoUploader({
  vendorId,
  logoUrl,
  photoUrls,
  onLogoChange,
  onPhotosChange,
}: {
  vendorId: string;
  logoUrl: string | null;
  photoUrls: string[];
  onLogoChange: (url: string | null) => void;
  onPhotosChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState<AssetKind | null>(null);
  const [errors, setErrors] = useState<Partial<Record<AssetKind, string>>>({});

  const hero = photoUrls[0] ?? null;
  const gallery = photoUrls.slice(1);

  async function upload(kind: AssetKind, e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    setErrors((prev) => ({ ...prev, [kind]: undefined }));

    if (kind === "gallery" && gallery.length + files.length > MAX_GALLERY) {
      setErrors((prev) => ({ ...prev, gallery: `Up to ${MAX_GALLERY} gallery photos.` }));
      return;
    }

    setUploading(kind);
    try {
      // Check every file first so a bad one doesn't leave half the batch uploaded.
      for (const file of files) {
        let problem: string | null;
        try {
          problem = imageProblem(kind, await readImageInfo(file));
        } catch {
          problem = "Couldn't read this image — try a different file.";
        }
        if (problem) throw new Error(`${file.name}: ${problem}`);
      }

      // After the checks (they're browser-only), so demo visitors still see
      // them work. Storage uploads go direct to Supabase, not through /api,
      // so the middleware's demo guard doesn't cover this one.
      if (isDemoClient()) throw new Error(DEMO_NOTICE);

      const supabase = createClient();
      const urls: string[] = [];
      for (const file of files) {
        // Generated name: no spaces/odd characters in the public URL.
        const ext = file.type === "image/png" ? "png" : "jpg";
        const path = `${vendorId}/${Date.now()}-${kind}-${urls.length}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("vendor-photos")
          .upload(path, file, { contentType: file.type });
        if (uploadErr) throw uploadErr;
        urls.push(supabase.storage.from("vendor-photos").getPublicUrl(path).data.publicUrl);
      }

      if (kind === "logo") onLogoChange(urls[0]);
      if (kind === "hero") onPhotosChange([urls[0], ...gallery]);
      if (kind === "gallery") onPhotosChange([hero!, ...gallery, ...urls]);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [kind]: err instanceof Error ? err.message : "Could not upload image",
      }));
    } finally {
      setUploading(null);
    }
  }

  function picker(kind: AssetKind, label: string, multiple = false) {
    return (
      <label className="inline-block cursor-pointer text-sm text-nyte-gold hover:underline">
        {uploading === kind ? "Checking & uploading..." : label}
        <input
          type="file"
          accept={ASSET_RULES[kind].types.join(",")}
          multiple={multiple}
          disabled={uploading !== null}
          onChange={(e) => upload(kind, e)}
          className="sr-only"
        />
      </label>
    );
  }

  function section(kind: AssetKind, body: React.ReactNode) {
    return (
      <div>
        <span className="text-sm font-medium text-nyte-muted">{ASSET_RULES[kind].label}</span>
        <p className="text-xs text-nyte-muted/80">{ASSET_RULES[kind].hint}</p>
        <div className="mt-2">{body}</div>
        {errors[kind] && <p className="mt-1 text-xs text-red-400">{errors[kind]}</p>}
      </div>
    );
  }

  const removeButton = (onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute -right-2 -top-2 rounded-full bg-nyte-bg px-1.5 text-xs text-red-400 ring-1 ring-nyte-border"
    >
      ×
    </button>
  );

  return (
    <div className="space-y-6">
      {section(
        "logo",
        <div className="flex items-center gap-4">
          {logoUrl && (
            <div className="relative">
              {/* Checkerboard behind the logo so transparency is visible. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUrl}
                alt="Logo"
                className="h-16 w-16 rounded-lg bg-[repeating-conic-gradient(#2a2a2a_0_25%,#1a1a1a_0_50%)] bg-[length:12px_12px] object-contain p-1"
              />
              {removeButton(() => onLogoChange(null), "Remove logo")}
            </div>
          )}
          {picker("logo", logoUrl ? "Replace logo" : "+ Add logo")}
        </div>
      )}

      {section(
        "hero",
        <div className="flex items-center gap-4">
          {hero && (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hero} alt="Hero" className="aspect-video w-40 rounded-lg object-cover" />
              {/* Removing the hero would promote a gallery photo into its slot. */}
              {gallery.length === 0 && removeButton(() => onPhotosChange([]), "Remove hero image")}
            </div>
          )}
          {picker("hero", hero ? "Replace hero" : "+ Add hero image")}
        </div>
      )}

      {section(
        "gallery",
        <>
          {gallery.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-3">
              {gallery.map((url, i) => (
                <div key={url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Gallery photo ${i + 1}`} className="h-20 w-20 rounded-lg object-cover" />
                  {removeButton(
                    () => onPhotosChange(photoUrls.filter((u) => u !== url)),
                    `Remove gallery photo ${i + 1}`
                  )}
                </div>
              ))}
            </div>
          )}
          {gallery.length > MAX_GALLERY && (
            <p className="mb-2 text-xs text-red-400">Remove {gallery.length - MAX_GALLERY} — the limit is {MAX_GALLERY}.</p>
          )}
          {!hero ? (
            <p className="text-xs text-nyte-muted">Add a hero image first.</p>
          ) : (
            gallery.length < MAX_GALLERY && picker("gallery", "+ Add gallery photos", true)
          )}
        </>
      )}
    </div>
  );
}
