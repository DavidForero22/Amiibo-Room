import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { SUPPORTED_LANGUAGES as LANGUAGES, type Language } from "../src/i18n/languages";
import en from "../src/i18n/locales/en";
import es from "../src/i18n/locales/es";
import { CODE_URL, GUIDE_URLS, HOME_PATHS, homeUrl, LOCALES, SITE_URL, SOCIAL_IMAGE } from "../src/seo/pages";
import { escapeHtml } from "./escapeHtml";
import { notFoundPage } from "./notFoundPage";

/**
 * Prerender: gives each address its own static HTML (title, description,
 * canonical, Open Graph and a readable snapshot), so crawlers and link previews
 * get real content without running the app. React replaces the snapshot when it
 * mounts.
 *
 * Output: index.html (the house in English, which changes to the language of
 * the visitor at run time), es/index.html (in Spanish) and 404.html.
 */

const TEXTS = { en, es };

const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const ROOT_BLOCK = /<!--root:start-->[\s\S]*?<!--root:end-->/;

/** For search engines: the name of the site and what it is. */
const structuredData = (language: Language) => {
	const { common, seo } = TEXTS[language];
	const site = `${SITE_URL}/#site`;
	const data = {
		"@context": "https://schema.org",
		"@graph": [
			{ "@type": "WebSite", "@id": site, name: common.appName, url: homeUrl("en"), inLanguage: LANGUAGES },
			{
				"@type": ["VideoGame", "WebApplication"],
				name: common.appName,
				url: homeUrl(language),
				description: seo.home.description,
				image: SOCIAL_IMAGE.url,
				inLanguage: LANGUAGES,
				isPartOf: { "@id": site },
				author: { "@type": "Person", name: "Davitroon", url: "https://github.com/DavidForero22" },
				applicationCategory: "GameApplication",
				operatingSystem: "Any",
				gamePlatform: "Web browser",
				playMode: "https://schema.org/SinglePlayer",
				browserRequirements: "Requires JavaScript and WebGL 2",
				isAccessibleForFree: true,
				offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
			},
		],
	};
	return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
};

const headFor = (language: Language): string => {
	const { common, seo } = TEXTS[language];
	const title = escapeHtml(seo.home.title);
	const description = escapeHtml(seo.home.description);
	const others = LANGUAGES.filter((other) => other !== language);
	return [
		`<title>${title}</title>`,
		`<meta name="description" content="${description}" />`,
		`<link rel="canonical" href="${homeUrl(language)}" />`,
		...LANGUAGES.map((each) => `<link rel="alternate" hreflang="${each}" href="${homeUrl(each)}" />`),
		`<link rel="alternate" hreflang="x-default" href="${homeUrl("en")}" />`,
		structuredData(language),
		`<meta property="og:url" content="${homeUrl(language)}" />`,
		`<meta property="og:type" content="website" />`,
		`<meta property="og:site_name" content="${common.appName}" />`,
		`<meta property="og:locale" content="${LOCALES[language]}" />`,
		...others.map((other) => `<meta property="og:locale:alternate" content="${LOCALES[other]}" />`),
		`<meta property="og:title" content="${title}" />`,
		`<meta property="og:description" content="${description}" />`,
		`<meta property="og:image" content="${SOCIAL_IMAGE.url}" />`,
		`<meta property="og:image:type" content="${SOCIAL_IMAGE.type}" />`,
		`<meta property="og:image:width" content="${SOCIAL_IMAGE.width}" />`,
		`<meta property="og:image:height" content="${SOCIAL_IMAGE.height}" />`,
		`<meta property="og:image:alt" content="${common.appName}" />`,
		`<meta name="twitter:card" content="summary_large_image" />`,
		`<meta name="twitter:title" content="${title}" />`,
		`<meta name="twitter:description" content="${description}" />`,
		`<meta name="twitter:image" content="${SOCIAL_IMAGE.url}" />`,
	].join("\n    ");
};

/** A readable snapshot of the page, shown until the app mounts. */
const rootFor = (language: Language): string => {
	const { common, seo } = TEXTS[language];
	const link = (url: string, text: string, attributes = "") => `<a href="${url}"${attributes}>${escapeHtml(text)}</a>`;
	const links = [
		link(GUIDE_URLS[language], seo.home.guide),
		link(CODE_URL, seo.home.code),
		...LANGUAGES.filter((other) => other !== language).map((other) =>
			link(HOME_PATHS[other], TEXTS[other].seo.home.inThisLanguage, ` hreflang="${other}" lang="${other}"`)
		),
	];
	return `<main style="max-width:44rem;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.5">
      <h1>${escapeHtml(common.appName)}</h1>
      <p>${escapeHtml(seo.home.description)}</p>
      <p>${escapeHtml(seo.home.more)}</p>
      <p>${links.join(" · ")}</p>
    </main>`;
};

const fill = (html: string, language: Language) =>
	html
		.replace(/<html lang="\w+">/, `<html lang="${language}">`)
		.replace(SEO_BLOCK, () => `<!--seo:start-->\n    ${headFor(language)}\n    <!--seo:end-->`)
		.replace(ROOT_BLOCK, () => `<!--root:start--><div id="root">${rootFor(language)}</div><!--root:end-->`);

export default function prerender(): Plugin {
	let outDir = "dist";
	let font: string | undefined;

	return {
		name: "amiibo-room-prerender",
		configResolved(config) {
			outDir = join(config.root, config.build.outDir);
		},
		// Dev server and build both get the head and snapshot of the house
		transformIndexHtml: {
			order: "pre",
			handler: (html) => fill(html, "en"),
		},
		generateBundle(_options, bundle) {
			font = Object.keys(bundle).find((name) => /dotgothic16.*\.woff2$/.test(name));
		},
		// After the build: the other languages, cut from the built page, and the 404
		closeBundle() {
			const built = readFileSync(join(outDir, "index.html"), "utf8");
			for (const language of LANGUAGES.filter((each) => HOME_PATHS[each] !== "/")) {
				const folder = join(outDir, HOME_PATHS[language]);
				mkdirSync(folder, { recursive: true });
				writeFileSync(join(folder, "index.html"), fill(built, language));
			}
			writeFileSync(join(outDir, "404.html"), notFoundPage(font));
		},
	};
}
