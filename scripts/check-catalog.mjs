#!/usr/bin/env node
// The catalog gate.
//
// The landing lists four services (plan decision D15). That is a publication
// decision, not a data-entry one, and the failure this gate prevents is quiet:
// someone adds `vault` or `mon` to services.yaml because it "should be public
// too", and the front page starts advertising the internal surface. A reviewer
// reading a YAML diff sees a line; this sees a policy.
//
// It also refuses a URL that is not one of the four published subdomains, so a
// typo cannot point a card at a host that happens to answer.

import { readFileSync } from "node:fs";

const root = new URL("..", import.meta.url).pathname;

// Changing this list is the decision. It is deliberately a literal in a script
// rather than a variable in the data file: the point is that adding a service
// takes a code review of the policy, not an edit to one YAML line.
const PUBLISHED = new Set(["cloud", "send", "mail", "meet"]);

// Hosts that must never appear anywhere in this repository's published data.
// They exist, they answer, and a visitor has no business knowing they do.
//
// `auth` is the one exception, and it is not a service in the catalog: it is
// where the "Sign in" button goes. A visitor has to reach it or the page has no
// purpose, and its hostname is not a secret — it answers to any probe.
const INTERNAL = ["vault", "mon", "cdn", "git", "lt", "agent", "admin", "dash"];
const ALLOWED_INTERNAL = [/^https:\/\/auth\.nada\.mu(\/|$)/];

const problems = [];

const yaml = readFileSync(`${root}src/data/services.yaml`, "utf8");
const ids = [...yaml.matchAll(/^-\s+id:\s*(\S+)\s*$/gm)].map((m) => m[1]);
const urls = [...yaml.matchAll(/^\s+url:\s*(\S+)\s*$/gm)].map((m) => m[1]);

if (ids.length === 0) problems.push("services.yaml: no entries found — the parser is wrong or the file is empty");

const seen = new Set();
for (const id of ids) {
  if (seen.has(id)) problems.push(`services.yaml: duplicate id ${id}`);
  seen.add(id);
  if (!PUBLISHED.has(id)) {
    problems.push(
      `services.yaml: ${id} is not on the published list (${[...PUBLISHED].join(", ")}) — ` +
        "adding a service is a publication decision, record it in the plan and in this list first",
    );
  }
}

for (const id of PUBLISHED) {
  if (!seen.has(id)) problems.push(`services.yaml: ${id} is published but missing from the catalog`);
}

for (const url of urls) {
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    problems.push(`services.yaml: not a URL: ${url}`);
    continue;
  }
  const label = host.split(".")[0];
  if (!PUBLISHED.has(label)) problems.push(`services.yaml: ${url} points at an unpublished subdomain`);
}

// The rest of the repository may not name an internal host either: a comment
// mentioning one is a hint, and hints end up in the built page.
const sources = ["src/data/services.yaml", "src/i18n/en.json", "src/i18n/ru.json", "src/config.ts"];
for (const rel of sources) {
  const text = readFileSync(`${root}${rel}`, "utf8");
  for (const host of INTERNAL) {
    const re = new RegExp(`\\b${host}\\.nada\\.mu\\b`);
    if (!re.test(text)) continue;
    // auth.nada.mu is allowed, but only as the sign-in target.
    if (host === "auth" || ALLOWED_INTERNAL.some((a) => a.test(text))) {
      if (host === "auth") continue;
    }
    problems.push(`${rel}: names internal host ${host}.nada.mu`);
  }
}

if (problems.length) {
  console.error(`catalog: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

console.log(`catalog: ${ids.length} published service(s), no internal hosts`);
