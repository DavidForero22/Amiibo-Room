/**
 * Single source of truth for SEO. Used at build time (scripts/prerender.ts writes
 * each page's own HTML) and at run time (useHead keeps the head in step with the language).
 */

/** Production origin. Canonical, Open Graph and sitemap URLs are built from it. */
export const SITE_URL = "https://amiiboroom.vercel.app";

/** The house is the only page with an address of its own. */
export const HOME_URL = `${SITE_URL}/`;

export type PageKey = "home" | "notFound";

/** The link-preview image: the road of the intro opening onto the bedroom. */
export const SOCIAL_IMAGE = { url: `${SITE_URL}/home_social_thumb.webp`, width: 1200, height: 630, type: "image/webp" } as const;
