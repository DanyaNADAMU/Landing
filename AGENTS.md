---
project: Landing
ruleset: 2
class: service
staging: test
production: glacier
summary: The park's public landing page — a static Astro build served by nginx on the apex domain, next to a Next.js panel that owns every other path there.
---

# Landing — Project Rules

This file is loaded on every request, so it carries only what must never be
missed plus a routing table. Everything procedural lives in `docs/procedures/`.

## What this is

Six public services and what the park is, in two languages, as static files.
It is a marketing surface, not an application: no login, no database, no
client-side routing, no data of its own.

It shares an origin with the `Utka` panel. `nada.mu/` belongs to this site;
`/dash`, `/admin`, `/api/*`, `/_next/*`, `/guide/*` and the subscription regex
belong to the panel and must never be shadowed. That constraint is the reason
this site's URL layout is not a free choice — see `docs/procedures/deploy.md`.

## Non-negotiables

- **No path outside `/en/`, `/ru/` and `/_astro/`.** nginx reserves exactly
  those three prefixes for this site. An asset referenced from the site root
  would be answered by the panel's `location /` — the built-output gate fails on
  it, because the failure is silent in a browser.
- **The catalog is six public services.** `cloud`, `send`, `mail`, `meet`,
  `vault`, `mumble` — see `scripts/check-catalog.mjs`. Adding one is a
  publication decision: record it in `Infra/docs/plans/` first, then in the
  gate and `src/content.config.ts`.
- **No third-party request.** No analytics, no advertising pixel, no external
  font, no embed. The built-output gate fails on an external `<script src>`.
- **Tokens are copied, never re-implemented.** `src/styles/tokens.css` is the
  file published by `Design`; `DESIGN_PIN` holds its sha256 and CI compares them.
  A colour decision belongs in `Design/tokens/tokens.css`.
- **Both languages ship together.** A page exists in `src/pages/en/` and
  `src/pages/ru/`, or it does not exist. Dictionaries are JSON so a missing key
  is a type error.

## Module boundaries

- `src/data/` — the catalog, as data. It imports nothing.
- `src/i18n/` — dictionaries and the path helpers. No markup.
- `src/components/` — presentation. Never fetches: the site is static by
  construction and a runtime fetch would be the first thing to break the
  no-third-party promise.
- `src/layouts/Base.astro` — the document, the pre-paint theme script, the
  `hreflang` set. The only place that writes `<head>`.

## Routing — read before acting

| Before you… | Read |
|---|---|
| deploy, or touch the nginx hosting contract | `docs/procedures/deploy.md` |
| add or remove a service from the page | `scripts/check-catalog.mjs`, then `Infra/docs/plans/` |
| change colour, radius or type | `Design/tokens/tokens.css` (the only place), then re-copy and re-pin |
| ask why the stack or the URL layout is this | `Infra/docs/adr/0028-three-web-archetypes-and-a-pinned-design-system.md` |

## Conventions

- Commits: Conventional Commits, English, SSH-signed (`danya-git`), `Refs: <ID>`.
- Docs: bilingual `docs/en/` + `docs/ru/` for anything a reader outside the park
  would read; procedures in `docs/procedures/`.
- Gates are the specification: `npm run verify` (type check, three gates, build).
- Change log: a line under `## [Unreleased]` in the PR that changes the page.
