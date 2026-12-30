#!/usr/bin/env node
// Style-drift gate for the landing.
//
// Same contract as the panel's gate (Utka/Dyatel): colour decisions live in one
// file, which is copied from the public Design repository and pinned by sha256.
// Application code may use semantic utilities only — a Tailwind palette class, a
// hex literal or an rgb() call anywhere outside the token file fails the build.
//
// Differences from the panel gate, both deliberate:
//   - it enforces from the first commit (the panel needed a report phase because
//     it had 504 literals to sweep; this repository has never had any);
//   - `_astro/` output is skipped as a whole, and `scripts/check-html.mjs` gates
//     the built HTML instead, because compiled CSS legitimately contains values
//     derived from the tokens.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;

const PALETTE =
  /\b(?:bg|text|border|ring|outline|from|via|to|fill|stroke|shadow|divide|placeholder|accent|caret|decoration)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/;
// `&#039;` is an escape, not a colour.
const HEX = /(?<!&)#[0-9a-fA-F]{3,8}\b/;
const RGB = /\brgba?\(/;

const SOURCE = /\.(astro|tsx?|jsx?|css|mjs)$/;
const SKIP = [
  /^src\/styles\/tokens\.css$/,
  /^dist\//,
  /^node_modules\//,
  /^\.astro\//,
  /^scripts\//,
  // The theme-colour meta tag is read by the browser before any CSS exists, so
  // it cannot be a token; check-html.mjs verifies it matches both themes.
  /^src\/layouts\/Base\.astro$/,
];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === "dist" || entry === ".git" || entry === ".astro") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const hits = [];
for (const file of walk(root)) {
  const rel = relative(root, file).replaceAll("\\", "/");
  if (!SOURCE.test(rel) || SKIP.some((re) => re.test(rel))) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    // Per-line and explicit: a file-wide escape would hide the next literal.
    if (line.includes("design-gate: allow")) return;
    const where = `${rel}:${i + 1}`;
    if (PALETTE.test(line)) hits.push(`${where}  palette class  ${line.trim()}`);
    if (HEX.test(line) && !/name="theme-color"/.test(line))
      hits.push(`${where}  hex literal    ${line.trim()}`);
    if (RGB.test(line)) hits.push(`${where}  rgb()          ${line.trim()}`);
  });
}

const failures = [...hits];

// The copy must be exactly the bytes the Design repository published.
try {
  const pinned = readFileSync(join(root, "DESIGN_PIN"), "utf8").trim().split(/\s+/)[0];
  const actual = execFileSync("sha256sum", [join(root, "src/styles/tokens.css")], { encoding: "utf8" })
    .trim()
    .split(/\s+/)[0];
  if (pinned !== actual) {
    failures.push(
      `DESIGN_PIN mismatch: pinned ${pinned.slice(0, 12)}…, copied file is ${actual.slice(0, 12)}… ` +
        "— re-copy tokens.css from the Design repository and update the pin in the same commit",
    );
  }
} catch (err) {
  failures.push(`DESIGN_PIN could not be verified: ${err.message}`);
}

if (failures.length) {
  console.error(`style drift: ${hits.length} literal(s), ${failures.length - hits.length} pin problem(s)`);
  for (const f of failures) console.error(`  ${f}`);
  console.error(
    "\nUse the semantic tokens (bg-card, text-muted-foreground, border-border, …)." +
      "\nA genuinely new colour belongs in Design/tokens/tokens.css, not here.",
  );
  process.exit(1);
}

console.log("style drift: none — semantic utilities only, DESIGN_PIN matches");
