"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isDemoClient, DEMO_NOTICE } from "@/lib/demo/client";

export function PhotoUploader({
  vendorId,
  photoUrls,
  onChange,
}: {
  vendorId: string;
  photoUrls: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError(null);
    // Storage uploads go direct to Supabase, not through /api, so the
    // middleware's demo guard doesn't cover this one.
    if (isDemoClient()) {
      setError(DEMO_NOTICE);
      e.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: string[] = [];

      for (const file of Array.from(files)) {
        const path = `${vendorId}/${Date.now()}-${file.name}`;
        const { error: uploadErr } = await supabase.storage
          .from("vendor-photos")
          .upload(path, file, { contentType: file.type });
        if (uploadErr) throw uploadErr;

        const { data } = supabase.storage.from("vendor-photos").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }

      onChange([...photoUrls, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload photo");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removePhoto(url: string) {
    onChange(photoUrls.filter((u) => u !== url));
  }

  return (
    <div>
      <span className="text-sm font-medium text-nyte-muted">Photos</span>

      {photoUrls.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-3">
          {photoUrls.map((url) => (
            <div key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(url)}
                className="absolute -right-2 -top-2 rounded-full bg-nyte-bg px-1.5 text-xs text-red-400 ring-1 ring-nyte-border"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="mt-3 inline-block cursor-pointer text-sm text-nyte-gold hover:underline">
        {uploading ? "Uploading..." : "+ Add photos"}
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={uploading}
          onChange={handleFiles}
          className="hidden"
        />
      </label>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
