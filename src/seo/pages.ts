import type { Language } from "../i18n/languages";

/**
 * Single source of truth for SEO. Used at build time (scripts/prerender.ts writes
 * the HTML of each address) and at run time (useHead keeps the head in step with the language).
 */

/** Production origin. Canonical, Open Graph and sitemap URLs are built from it. */
export const SITE_URL = "https://amiiboroom.vercel.app";

/**
 * The house has an address for each language, so that search engines find both.
 * The English one adapts to the browser of whoever comes; the others do not.
 */
export const HOME_PATHS: Record<Language, string> = { en: "/", es: "/es/" };

export const homeUrl = (language: Language) => SITE_URL + HOME_PATHS[language];

export const LOCALES: Record<Language, string> = { en: "en_US", es: "es_ES" };

/** The language of an address, or undefined at the one that adapts. */
export const languageAt = (path: string): Language | undefined => (/^\/es(\/|$)/.test(path) ? "es" : undefined);

/** The link-preview image: the road of the intro opening onto the bedroom. JPEG, because not every service takes WebP. */
export const SOCIAL_IMAGE = { url: `${SITE_URL}/home_social_thumb.jpg`, width: 1200, height: 630, type: "image/jpeg" } as const;

export const CODE_URL = "https://github.com/DavidForero22/Amiibo-Room";

export const GUIDE_URLS: Record<Language, string> = {
	en: `${CODE_URL}/blob/main/docs/user-guide.md`,
	es: `${CODE_URL}/blob/main/docs/user-guide.es.md`,
};
