#!/usr/bin/env node
// The built-output gate.
//
// The style gate reads sources; this one reads what will actually be served,
// because the landing shares an origin with a Next.js application and the
// failure modes of that are invisible in source:
//
//   * an asset referenced from the site root (`/duck.png`) would be answered by
//     the application's `location /`, not by this site — a 404 or, worse, a
//     different page's asset;
//   * a third-party script would appear on a page whose whole promise is that
//     there are none;
//   * a stylesheet link would cost a round trip on a phone, and the build is
//     configured to inline it;
//   * a missing hreflang or canonical makes the two languages compete for the
//     same search result.
//
// Run after `astro build`.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = join(new URL("..", import.meta.url).pathname, "dist");
const problems = [];

const PAGES = ["en/index.html", "ru/index.html"];
const LOCALES = ["en", "ru"];

// Absolute links that are allowed to leave the site.
const EXTERNAL_ALLOWED = [
  // The canonical and hreflang links point at this site's own absolute URLs.
  /^https:\/\/nada\.mu\/(en|ru)(\/|$)/,
  // The six published services, and the sign-in portal.
  /^https:\/\/(cloud|send|mail|meet|vault|mumble)\.nada\.mu(\/|$)/,
  /^https:\/\/auth\.nada\.mu(\/|$)/,
];

function files(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files(full, out);
    else out.push(full);
  }
  return out;
}

for (const page of PAGES) {
  const lang = page.split("/")[0];
  let html;
  try {
    html = readFileSync(join(dist, page), "utf8");
  } catch {
    problems.push(`${page}: missing from the build`);
    continue;
  }

  if (!new RegExp(`<html[^>]+lang="${lang}"`).test(html)) problems.push(`${page}: <html lang> is not ${lang}`);

  if (!/<link rel="canonical" href="https:\/\/nada\.mu\/(en|ru)\/">/.test(html))
    problems.push(`${page}: no absolutle canonical link`);

  for (const code of [...LOCALES, "x-default"]) {
    if (!new RegExp(`<link rel="alternate" hreflang="${code}" href="https://nada\\.mu/`).test(html))
      problems.push(`${page}: missing hreflang=${code}`);
  }

  for (const prop of ["og:title", "og:description", "og:url", "og:image", "og:locale"]) {
    if (!html.includes(`property="${prop}"`)) problems.push(`${page}: missing ${prop}`);
  }

  // Scripts must be inline: there is no third-party origin on this page.
  if (/<script[^>]+src=/.test(html)) problems.push(`${page}: an external script tag is present`);

  // Stylesheet must be inlined (astro.config: inlineStylesheets "always").
  if (/<link[^>]+rel="stylesheet"/.test(html)) problems.push(`${page}: an external stylesheet link is present`);

  // Every asset path must live under the one prefix nginx reserves for this site.
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (ref.startsWith("#") || ref.startsWith("mailto:")) continue;
    if (ref.startsWith("https://")) {
      if (!EXTERNAL_ALLOWED.some((re) => re.test(ref))) problems.push(`${page}: unexpected external link ${ref}`);
      continue;
    }
    if (ref.startsWith("/_astro/")) continue;
    if (/^\/(en|ru)(\/|$)/.test(ref)) continue;
    problems.push(`${page}: reference outside /_astro/ and the locale prefixes: ${ref}`);
  }

  const bytes = Buffer.byteLength(html);
  if (bytes > 120_000) problems.push(`${page}: ${bytes} bytes — the page budget is 120 KB with CSS inlined`);
}

// Font subsets: Latin and Cyrillic for two families, and nothing else. A fifth
// woff2 means a page is carrying glyphs nobody reads.
const fonts = files(dist).filter((f) => f.endsWith(".woff2"));
if (fonts.length !== 4) {
  problems.push(`dist: ${fonts.length} font files, expected 4 (inter+mono × latin+cyrillic)`);
}

const icon = files(dist).filter((f) => f.includes("/duck.") && f.endsWith(".png"));
if (icon.length !== 1) problems.push(`dist: ${icon.length} duck images, expected exactly 1`);

if (!files(dist).some((f) => f.endsWith("sitemap-index.xml")))
  problems.push("dist: no sitemap-index.xml — the sitemap integration did not run");

if (problems.length) {
  console.error(`built output: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

console.log(`built output: ${PAGES.length} pages, ${fonts.length} fonts, one icon, sitemap present`);
