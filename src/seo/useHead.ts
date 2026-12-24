import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { homeUrl, languageAt, LOCALES } from "./pages";

/** Creates the tag if it is not there yet, then sets its content. */
const meta = (key: "name" | "property", name: string, content: string) => {
	let tag = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${name}"]`);
	if (!tag) {
		tag = document.createElement("meta");
		tag.setAttribute(key, name);
		document.head.appendChild(tag);
	}
	tag.content = content;
};

/**
 * Title and description in the language of the person, and the address if it
 * changes with it. The rest is written by scripts/prerender.ts.
 */
export const useHead = () => {
	const { t, i18n } = useTranslation();

	useEffect(() => {
		const title = t("seo.home.title");
		const description = t("seo.home.description");
		const url = homeUrl(languageAt(window.location.pathname) ?? "en");
		document.title = title;
		document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute("href", url);
		meta("name", "description", description);
		meta("property", "og:url", url);
		meta("property", "og:title", title);
		meta("property", "og:description", description);
		meta("property", "og:locale", LOCALES[i18n.resolvedLanguage === "es" ? "es" : "en"]);
		meta("name", "twitter:title", title);
		meta("name", "twitter:description", description);
	}, [t, i18n.resolvedLanguage]);
};
