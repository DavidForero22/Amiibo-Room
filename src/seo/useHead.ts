import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import type { PageKey } from "./pages";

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
 * Title and description in the language of the person. What does not depend on
 * it is written by scripts/prerender.ts, except on the development server,
 * which gives every address the head of the house.
 */
export const useHead = (page: PageKey) => {
	const { t, i18n } = useTranslation();

	useEffect(() => {
		const title = t(`seo.${page}.title`);
		const description = t(`seo.${page}.description`);
		document.title = title;
		meta("name", "description", description);
		meta("property", "og:title", title);
		meta("property", "og:description", description);
		meta("property", "og:locale", i18n.resolvedLanguage === "es" ? "es_ES" : "en_US");
		meta("name", "twitter:title", title);
		meta("name", "twitter:description", description);
	}, [page, t, i18n.resolvedLanguage]);
};
