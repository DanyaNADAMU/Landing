import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

// One entry per service, each carrying both languages. Splitting the file per
// locale would let `ru` and `en` disagree about which services exist, which is
// the failure mode hreflang cannot catch.
const languages = z.object({
  tagline: z.string().min(1),
  summary: z.string().min(1),
});

const services = defineCollection({
  loader: file("./src/data/services.yaml"),
  schema: z.object({
    // `id` is the subdomain, the mailbox local part and the name shown in the
    // UI — the park's triple-identity rule. It is not a display string.
    id: z.enum(["cloud", "send", "mail", "meet", "vault", "mumble"]),
    name: z.string().min(1),
    url: z.string().url(),
    address: z.string().min(1),
    order: z.number().int().positive(),
    en: languages,
    ru: languages,
  }),
});

export const collections = { services };
