import type { Plugin } from "vite";

/**
 * The entry only holds the intro and asks for the application when it runs.
 * This tells the browser to fetch the application at the same time as the entry,
 * and gives its size to src/download.ts, which follows the download.
 */
export default function preloadApp(): Plugin {
	return {
		name: "amiibo-room-preload-app",
		transformIndexHtml: {
			order: "post",
			handler: (_html, { bundle }) => {
				const app = Object.values(bundle ?? {}).find(
					(file) => file.type === "chunk" && file.isDynamicEntry && file.name === "mount"
				);
				if (!app) return [];
				const size = app.type === "chunk" ? Buffer.byteLength(app.code) : 0;
				return [
					{
						tag: "link",
						attrs: { rel: "preload", as: "fetch", crossorigin: true, href: `/${app.fileName}`, "data-size": String(size) },
						injectTo: "head",
					},
				];
			},
		},
	};
}
