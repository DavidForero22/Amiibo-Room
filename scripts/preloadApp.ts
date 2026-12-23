import type { Plugin } from "vite";

/**
 * The entry only holds the intro and asks for the application when it runs.
 * This tells the browser to fetch the application at the same time as the entry.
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
				return [{ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `/${app.fileName}` }, injectTo: "head" }];
			},
		},
	};
}
