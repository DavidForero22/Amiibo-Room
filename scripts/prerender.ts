import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import en from "../src/i18n/locales/en";
import { HOME_URL, SOCIAL_IMAGE, type PageKey } from "../src/seo/pages";

/**
 * Prerender: gives each page its own static HTML (title, description,
 * canonical, Open Graph and a readable snapshot), so crawlers and link previews
 * get real content without running the app. React replaces the snapshot when it
 * mounts. It is in English, the default language; the app switches to the
 * visitor's language at run time.
 *
 * Output: index.html (the house) and 404.html (what the host answers to any other address).
 */

const escapeHtml = (s: string) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const ROOT_BLOCK = /<!--root:start-->[\s\S]*?<!--root:end-->/;

/** For search engines. */
const structuredData = () => {
	const data = {
		"@context": "https://schema.org",
		"@type": "WebApplication",
		name: en.common.appName,
		url: HOME_URL,
		description: en.seo.home.description,
		applicationCategory: "GameApplication",
		operatingSystem: "Any",
		browserRequirements: "Requires JavaScript",
		offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
	};
	return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
};

/** The head tags for one page. */
const headFor = (page: PageKey): string => {
	const title = escapeHtml(en.seo[page].title);
	const description = escapeHtml(en.seo[page].description);
	return [
		`<title>${title}</title>`,
		`<meta name="description" content="${description}" />`,
		...(page === "home"
			? [
					`<link rel="canonical" href="${HOME_URL}" />`,
					`<meta property="og:url" content="${HOME_URL}" />`,
					structuredData(),
				]
			: [`<meta name="robots" content="noindex" />`]),
		`<meta property="og:type" content="website" />`,
		`<meta property="og:site_name" content="${en.common.appName}" />`,
		`<meta property="og:locale" content="en_US" />`,
		`<meta property="og:locale:alternate" content="es_ES" />`,
		`<meta property="og:title" content="${title}" />`,
		`<meta property="og:description" content="${description}" />`,
		`<meta property="og:image" content="${SOCIAL_IMAGE.url}" />`,
		`<meta property="og:image:type" content="${SOCIAL_IMAGE.type}" />`,
		`<meta property="og:image:width" content="${SOCIAL_IMAGE.width}" />`,
		`<meta property="og:image:height" content="${SOCIAL_IMAGE.height}" />`,
		`<meta property="og:image:alt" content="${en.common.appName}" />`,
		`<meta name="twitter:card" content="summary_large_image" />`,
		`<meta name="twitter:title" content="${title}" />`,
		`<meta name="twitter:description" content="${description}" />`,
		`<meta name="twitter:image" content="${SOCIAL_IMAGE.url}" />`,
	].join("\n    ");
};

/** A readable snapshot of the page, shown until the app mounts. */
const rootFor = (page: PageKey): string => {
	const heading = page === "home" ? en.common.appName : en.seo.notFound.heading;
	const link = page === "home" ? "" : `\n      <p><a href="/">${escapeHtml(en.seo.notFound.back)}</a></p>`;
	return `<main style="max-width:44rem;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.5">
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeHtml(en.seo[page].description)}</p>${link}
    </main>`;
};

const fill = (html: string, page: PageKey) =>
	html
		.replace(SEO_BLOCK, () => `<!--seo:start-->\n    ${headFor(page)}\n    <!--seo:end-->`)
		.replace(ROOT_BLOCK, () => `<!--root:start--><div id="root">${rootFor(page)}</div><!--root:end-->`);

export default function prerender(): Plugin {
	let outDir = "dist";

	return {
		name: "amiibo-room-prerender",
		configResolved(config) {
			outDir = join(config.root, config.build.outDir);
		},
		// Dev server and build both get the head and snapshot of the house
		transformIndexHtml: {
			order: "pre",
			handler: (html) => fill(html, "home"),
		},
		// After the build: the 404, cut from the built page
		closeBundle() {
			const built = readFileSync(join(outDir, "index.html"), "utf8");
			writeFileSync(join(outDir, "404.html"), fill(built, "notFound"));
		},
	};
}
