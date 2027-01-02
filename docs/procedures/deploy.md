# Hosting contract

This repository produces a directory of static files. nginx serves it at the apex
domain, **in the same `server` block as the `Utka` panel**, because both live on
`nada.mu` and a second server block for one hostname is not possible.

That shared origin is the whole of the risk here, and it is why this document
exists: the panel owns `location /`, so anything this site references that is not
under a reserved prefix is answered by the panel instead — silently, with a 404 or
with someone else's asset.

## Reserved surface

The landing receives exactly these nginx locations and nothing else:

| Location | Serves |
|---|---|
| `= /` | `302` to `/ru/` or `/en/`, chosen from `Accept-Language`; English otherwise |
| `^~ /ru/` | the Russian site |
| `^~ /en/` | the English site |
| `^~ /_astro/` | content-hashed assets: fonts, the mark. `expires 1y`, `immutable` |
| `= /robots.txt` | this site's robots policy |
| `= /sitemap-index.xml`, `= /sitemap-0.xml` | the sitemap the build writes |

Everything else — `/dash`, `/admin`, `/api/*`, `/_next/*`, `/guide/*`, the
subscription endpoints and the six-word BIP39 slugs — belongs to the panel and is
untouched. Exact matches (`=`) beat every regex; `^~` prefixes stop the regex
locations in the vhost (the subscription matcher) from ever being consulted, so
`/ru/blog/whatever` can never be mistaken for a subscription slug.

Consequences, which are not negotiable downstream:

- **No file lives at the site root except `robots.txt` and the two sitemaps.**
  `public/` in this repository holds `robots.txt` only; the mark and the fonts
  are imported as assets so the build hashes them into `/_astro/`.
- **No `index.html` at `/`.** The language choice is a redirect, so the root has
  no page of its own — that is what keeps `/en/` and `/ru/` as distinct URLs with
  `hreflang`, instead of one URL serving two languages.
- **No second-level paths.** A `/blog/` or `/docs/` prefix would have to be added
  to the reserved table, in nginx, deliberately. Adding a page under an existing
  language prefix needs nothing.

## Delivery

Built by `.github/workflows/build.yml`; the artifact is `landing-dist.tar.gz` plus
its sha256. Delivered by **Ansible from the controller** — the landing has no
deploy user and no SSH wrapper, because it has no runtime: it is files.

```
/var/www/landing/
├── releases/
│   └── <version>/        one unpacked build: en/, ru/, _astro/, robots.txt, sitemaps
└── current -> releases/<version>
```

nginx reads through `current`, so a deploy is a symlink flip and a rollback is the
previous directory. The `landing` role in `Infra` owns the directory, the snippet
and the flip; `roles/utka` includes the snippet into the vhost when the landing is
enabled on that host.

Verification after a deploy, from the host:

```
curl -sI -H 'Host: nada.mu' https://127.0.0.1/ | head -1          # 302
curl -s  -H 'Host: nada.mu' https://127.0.0.1/ru/ | grep -o '<html lang="ru"'   # present
curl -s  -H 'Host: nada.mu' https://127.0.0.1/en/ | grep -o 'hreflang="ru"'     # present
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: nada.mu' https://127.0.0.1/_astro/<any-hashed-asset>
```

And the panel must be unchanged, which is checked in the same run: `/dash`
redirects to sign-in exactly as before, and a subscription request still answers
with the same bytes.

## Optional server-side include slot

The home template emits a neutral nginx SSI include marker (`/_extra/{en,ru}/`
with an empty `stub="slot_empty"` block) after the public services section. This
repository never stores any private or gated content: when the hosting nginx
enables `ssi on;` with an internal `auth_request`-protected location, it can
substitute host-rendered HTML server-side before responding, and set
`Cache-Control: private, no-store` on `/en/` and `/ru/`. When SSI is off (local
previews, clones), browsers ignore the comment and render the static page
unchanged.

## What this site does not do

No analytics, no external requests, no cookies of its own. The single stored
value is `park_theme` in `localStorage` — the same key every other surface on the
domain uses, so a theme chosen on the landing is the theme the panel opens in.
