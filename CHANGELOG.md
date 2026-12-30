# Changelog

All notable changes to the `Landing` project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
