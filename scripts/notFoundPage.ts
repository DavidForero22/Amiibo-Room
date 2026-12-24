import en from "../src/i18n/locales/en";
import es from "../src/i18n/locales/es";
import { HOME_PATHS } from "../src/seo/pages";
import { STORAGE_KEYS } from "../src/storageKeys";
import { escapeHtml } from "./escapeHtml";

const TEXTS = { en: en.seo.notFound, es: es.seo.notFound };

/**
 * What the host answers, with a real 404, to any address that is not the
 * house. It does not load the application: it brings both languages and shows one.
 */
export const notFoundPage = (font?: string) => {
	const part = (language: keyof typeof TEXTS) => {
		const { heading, description, back } = TEXTS[language];
		return `<main lang="${language}">
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeHtml(description)}</p>
      <a href="${HOME_PATHS[language]}">${escapeHtml(back)}</a>
    </main>`;
	};
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(TEXTS.en.title)}</title>
    <meta name="robots" content="noindex" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0d0a0c" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <style>
      ${font ? `@font-face { font-family: DotGothic16; src: url(/${font}); font-display: swap; }` : ""}
      body { display: grid; place-content: center; min-height: 100dvh; margin: 0; padding: 24px; box-sizing: border-box; background: #0d0a0c; color: #f3e3c8; color-scheme: dark; font-family: system-ui, sans-serif; line-height: 1.5; text-align: center; }
      h1 { margin: 0; font: 400 clamp(1.6rem, 5vw, 2.6rem) / 1.2 DotGothic16, monospace; }
      a { display: inline-flex; align-items: center; min-height: 44px; color: inherit; text-underline-offset: 4px; }
      html:not([lang="es"]) [lang="es"], html[lang="es"] [lang="en"] { display: none; }
    </style>
    <script>
      (function () {
        var chosen = null;
        try { chosen = localStorage.getItem("${STORAGE_KEYS.language}"); } catch (error) { /* The browser does not let the page save */ }
        if (/^\\/es(\\/|$)/.test(location.pathname)) chosen = "es";
        if (!/^es/.test(chosen || navigator.language)) return;
        document.documentElement.lang = "es";
        document.title = ${JSON.stringify(TEXTS.es.title)};
      })();
    </script>
  </head>

  <body>
    ${part("en")}
    ${part("es")}
  </body>
</html>
`;
};
