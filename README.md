# The public landing page of the nada.mu park

Static Astro output, two languages, served by nginx at the apex domain next to a
Next.js panel that owns every other path there.

```
npm install
npm run dev        # http://localhost:4321/en/ and /ru/
npm run verify     # type check + three gates + production build
```

| | |
|---|---|
| Framework | Astro 7, static output, no framework runtime |
| Styles | Tailwind v4 + `Design` tokens, copied and pinned by sha256 (`DESIGN_PIN`) |
| Fonts | Self-hosted Inter and JetBrains Mono, Latin + Cyrillic subsets only |
| Languages | `/en/` and `/ru/`, prefixed for both locales, `hreflang` in the page and the sitemap |
| Theme | Light and dark from one set of tokens; the class is set before first paint |
| Content | `src/data/services.yaml` — four services, checked by `scripts/check-catalog.mjs` |

The gates are the point of this repository as much as the page is:

```
scripts/check-style-drift.mjs   no palette class, no hex, no rgb(); DESIGN_PIN matches
scripts/check-catalog.mjs       only the four published services, no internal hosts
scripts/check-html.mjs          built HTML: canonical, hreflang, no third-party script,
                                every asset under /_astro/, page and font budgets
```

## Why the URL layout is not a free choice

This site shares `nada.mu` with the panel. nginx gives it `location = /` (a
redirect to a language), `^~ /ru/`, `^~ /en/` and `^~ /_astro/`, and nothing
else — a file served from the site root would be answered by the panel instead.
That is why there is no `/blog/`, no root `index.html` and no `/public` asset at
the top level; see `docs/procedures/deploy.md`.

## License

MIT — see `LICENSE`.
