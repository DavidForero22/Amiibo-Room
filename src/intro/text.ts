import { STORAGE_KEYS } from "../storageKeys";

/** The intro is seen before the translations arrive, so it carries its own words. */
const TEXT = {
	en: { skip: "Skip", waiting: "Getting your room ready…" },
	es: { skip: "Saltar", waiting: "Preparando tu habitación…" },
};

/** The saved language, else the browser's: the same order as in src/i18n. */
export const introText = () => {
	let saved: string | null = null;
	try {
		saved = localStorage.getItem(STORAGE_KEYS.language);
	} catch {
		/* storage unavailable */
	}
	return (saved ?? navigator.language).startsWith("es") ? TEXT.es : TEXT.en;
};
