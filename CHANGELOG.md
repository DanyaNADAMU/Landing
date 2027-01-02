# Changelog

All notable changes to the `Landing` project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [v0.2.0] - 2027-01-02

### Added

- **Published `vault` and `mumble` on the public landing** (six services in a
  balanced 3×2 desktop grid), updated `src/content.config.ts`,
  `scripts/check-catalog.mjs` and `scripts/check-html.mjs` accordingly.
- **Added the "How to join" (`#access`) section** and a "Create account" hero
  action pointing at `auth.nada.mu/enroll` (`?lang=en` for English), removing
  the outdated "there is no sign-up form" copy.
- **Added a neutral nginx SSI include slot** (`/_extra/{en,ru}/`, empty stub)
  after `#services` so hosting can inject authenticated content server-side
  without storing private data in this public repository.

## [v0.1.0] - 2026-12-30

### Added

- **A release pipeline that produces the artifact production deploys.** A signed
  `vMAJOR.MINOR.PATCH` tag gates through the shared `release-precheck` (SemVer, a
  CHANGELOG section, an SSH signature against `.allowed_signers`, ancestry from
  `main`), re-runs every gate, and attaches `landing-dist.tar.gz` with its
  sha256 to the GitHub release. `Infra`'s role `landing` downloads exactly that
  asset, so what production serves is what a signed tag built.

### Added

- **The park's landing page exists.** An Astro static build at `/en/` and `/ru/`
  on `nada.mu`: what the park is, the four services a visitor can use (`cloud`,
  `send`, `mail`, `meet`), and how it runs. Colour, radii and type come from the
  `Design` tokens, copied and pinned by sha256 like every other surface; Inter
  and JetBrains Mono are self-hosted, Latin and Cyrillic subsets only.
- **Both languages are real URLs**, `hreflang` in the page and in the sitemap,
  and the root is a `302` to the visitor's language. This is what lets the site
  share `nada.mu` with the panel without either one serving two languages from
  one path.
- **Three gates instead of review discipline.** `check-style-drift.mjs` (no
  palette class, hex or `rgb()`; `DESIGN_PIN` matches), `check-catalog.mjs`
  (only the four published services; no internal host may be named anywhere the
  build reads), `check-html.mjs` (built output: canonical, `hreflang`, no
  third-party script, every asset under `/_astro/`, page and font budgets).
- **Dark and light from one set of tokens**, the class applied before first
  paint from `localStorage` or `prefers-color-scheme`, and the switch is two
  elements selected by that class — so its label is correct before JavaScript
  runs and there is no flash on a slow link.
