import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { SUPPORTED_LANGUAGES, type Language } from "./languages";
import en from "./locales/en";
import es from "./locales/es";
import { HOME_PATHS, languageAt } from "../seo/pages";
import { STORAGE_KEYS } from "../storageKeys";

/** Each language named in itself, as shown in the language picker. */
export const LANGUAGE_NAMES: Record<Language, string> = {
	en: "English",
	es: "Español",
};

export const resources = {
	en: { translation: en },
	es: { translation: es },
} as const;

/**
 * i18next setup. The language is that of the address, if it has one. If not, it
 * is picked from the saved choice first, then the browser, and falls back to English. The choice is kept in LocalStorage.
 */
i18n
	.use(LanguageDetector)
	.use(initReactI18next)
	.init({
		resources,
		lng: languageAt(window.location.pathname),
		fallbackLng: "en",
		supportedLngs: SUPPORTED_LANGUAGES,
		nonExplicitSupportedLngs: true, // "es-MX" -> "es"
		load: "languageOnly",
		detection: {
			order: ["localStorage", "navigator"],
			lookupLocalStorage: STORAGE_KEYS.language,
			caches: ["localStorage"],
		},
		interpolation: {
			escapeValue: false, // React already escapes
		},
		react: {
			transKeepBasicHtmlNodesFor: ["strong", "em", "br"],
		},
	});

/** Keeps <html lang> in sync so screen readers and hyphenation use the right language. */
const syncHtmlLang = (lng: string) => {
	document.documentElement.lang = lng;
};
syncHtmlLang(i18n.resolvedLanguage ?? "en");
i18n.on("languageChanged", () => syncHtmlLang(i18n.resolvedLanguage ?? "en"));

/** Changes the language, and the address with it, so that it can be shared or reloaded. */
export const chooseLanguage = (language: Language) => {
	const { search, hash } = window.location;
	window.history.replaceState(null, "", HOME_PATHS[language] + search + hash);
	void i18n.changeLanguage(language);
};

export default i18n;
