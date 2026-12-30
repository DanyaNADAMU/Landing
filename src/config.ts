/**
 * Deployment-specific values, and nothing else.
 *
 * The repository is public: a clone must build with no knowledge of our domain.
 * Every value below therefore has a neutral default that produces a working
 * site, and a deployment overrides it through the environment.
 */

/** Where the SSO portal lives. Public default points at the park; a clone may point anywhere. */
export const authUrl = import.meta.env.PUBLIC_AUTH_URL ?? "https://auth.nada.mu";

/**
 * The mark.
 *
 * The Brand Sheet puts the canonical duck on the park CDN, but a landing that
 * fetched its own logo from a network origin would show a broken image the one
 * time the CDN is down — and the CDN is the thing this page is supposed to be
 * independent of. So the mark is committed here, hashed by the build, and the
 * CDN variant stays available for surfaces that cannot ship assets.
 */
export const logoAlt = "nada.mu";
