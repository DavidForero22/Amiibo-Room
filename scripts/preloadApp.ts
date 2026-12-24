import type { Plugin } from "vite";
import { appFiles, contentOf } from "./appFiles";

/**
 * The entry only holds the intro and asks for the application when it runs.
 * This tells the browser to fetch the application at the same time as the entry,
 * and gives the size of each file to src/download.ts, which follows the download.
 */
export default function preloadApp(): Plugin {
	return {
		name: "amiibo-room-preload-app",
		transformIndexHtml: {
			order: "post",
			handler: (_html, { bundle }) =>
				appFiles(bundle ?? {}).map((file) => ({
					tag: "link",
					attrs: {
						rel: "preload", as: "fetch", crossorigin: true, href: `/${file.fileName}`, "data-size": String(contentOf(file).length),
					},
					injectTo: "head",
				})),
		},
	};
}
