// Dependency audit gate for CI. Fails on any moderate+ advisory reachable from
// shipped code; advisories only reachable via apps/mobile (frozen Phase 0
// stub — not built or deployed, see CLAUDE.md) are counted but don't fail.
// Needs node_modules installed: without it pnpm reports no dependency paths,
// and an advisory with no paths is treated as blocking (fail closed).
// Run: node scripts/audit.mjs
import { spawnSync } from "node:child_process";

const BLOCKING = new Set(["moderate", "high", "critical"]);
const isMobileOnlyPath = (p) => /^apps[\\/_]+mobile\b/.test(p.trim());

const res = spawnSync("pnpm", ["audit", "--prod", "--json"], {
  encoding: "utf8",
  shell: process.platform === "win32",
  maxBuffer: 64 * 1024 * 1024,
});
let report;
try {
  report = JSON.parse(res.stdout);
} catch {
  console.error("Could not parse `pnpm audit --json` output:\n", res.stdout || res.stderr);
  process.exit(2);
}

const failing = [];
let mobileOnly = 0;
for (const adv of Object.values(report.advisories ?? {})) {
  const paths = adv.findings.flatMap((f) => f.paths);
  if (paths.length > 0 && paths.every(isMobileOnlyPath)) {
    mobileOnly++;
    continue;
  }
  if (BLOCKING.has(adv.severity)) failing.push(adv);
}

console.log(`Advisories only in frozen apps/mobile (not blocking): ${mobileOnly}`);
if (failing.length === 0) {
  console.log("No moderate+ advisories in shipped code.");
  process.exit(0);
}
for (const adv of failing) {
  const via = [...new Set(adv.findings.flatMap((f) => f.paths).filter((p) => !isMobileOnlyPath(p)))];
  console.log(`\n[${adv.severity}] ${adv.module_name}: ${adv.title}`);
  console.log(`  fixed in: ${adv.patched_versions}   ${adv.url}`);
  console.log(`  via: ${via.slice(0, 3).join("; ")}${via.length > 3 ? " …" : ""}`);
}
console.log(`\n${failing.length} advisory(ies) to fix.`);
process.exit(1);
