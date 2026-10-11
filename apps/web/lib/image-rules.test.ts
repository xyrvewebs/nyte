// Run: pnpm test (or npx tsx apps/web/lib/image-rules.test.ts)
import assert from "node:assert/strict";
import { imageProblem, MAX_BYTES, type ImageInfo } from "./image-rules";

const img = (o: Partial<ImageInfo>): ImageInfo => ({
  type: "image/png",
  size: 1000,
  width: 1920,
  height: 1080,
  hasTransparency: false,
  ...o,
});

// Logo: PNG, >= 512x512, transparent.
assert.equal(imageProblem("logo", img({ width: 512, height: 512, hasTransparency: true })), null);
assert.match(imageProblem("logo", img({ type: "image/jpeg", width: 512, height: 512 }))!, /PNG/);
assert.match(imageProblem("logo", img({ width: 511, height: 512, hasTransparency: true }))!, /512×512/);
assert.match(imageProblem("logo", img({ width: 512, height: 512 }))!, /transparent/);

// Hero: >= 1920x1080 and 16:9 (1% tolerance).
assert.equal(imageProblem("hero", img({ type: "image/jpeg" })), null);
assert.equal(imageProblem("hero", img({ width: 3840, height: 2160 })), null);
assert.equal(imageProblem("hero", img({ width: 1920, height: 1081 })), null); // within tolerance
assert.match(imageProblem("hero", img({ width: 1280, height: 720 }))!, /1920×1080/);
assert.match(imageProblem("hero", img({ width: 2400, height: 1600 }))!, /16:9/); // 3:2
assert.match(imageProblem("hero", img({ type: "image/webp" }))!, /JPEG or PNG/);

// Gallery: >= 1280x720, any aspect.
assert.equal(imageProblem("gallery", img({ width: 1280, height: 720 })), null);
assert.equal(imageProblem("gallery", img({ width: 1500, height: 1500 })), null);
assert.match(imageProblem("gallery", img({ width: 1279, height: 720 }))!, /1280×720/);

// Size cap applies to all kinds.
assert.match(imageProblem("gallery", img({ size: MAX_BYTES + 1 }))!, /10 MB/);

console.log("image-rules: all checks passed");
