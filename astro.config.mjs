// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// The landing is static files on the apex domain, next to a Next.js application
// that owns every other path there (`/dash`, `/admin`, `/api/*`, `/*.next/*`,
// `/guide/*`, and the subscription regex). Two consequences drive this config:
//
//  - `prefixDefaultLocale: true` puts every page under `/ru/` or `/en/`, so
//    nginx can `^~`-prefix those two paths and never let a landing asset fall
//    through to the application behind `location /`.
//  - `inlineStylesheets: "always"` means the first paint needs no CSS request at
//    all. The pages are short and the audience is on a phone behind a tunnel.
export default defineConfig({
  site: "https://nada.mu",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "ru"],
    routing: { prefixDefaultLocale: true },
  },
  integrations: [
    // hreflang lives in the sitemap as well as in the page head: a crawler that
    // only reads the sitemap must still see both languages of every URL.
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en", ru: "ru" },
      },
    }),
  ],
  build: {
    inlineStylesheets: "always",
    // Content-hashed assets land under `/_astro/`, the one prefix nginx reserves
    // for this site. `/public` files would sit at the root and collide with the
    // application, so nothing user-visible lives there.
    assets: "_astro",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
