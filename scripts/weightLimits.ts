import { brotliCompressSync } from "node:zlib";
import type { Plugin } from "vite";
import { appFiles, contentOf } from "./appFiles";

/** In kB, as they travel. With some room to grow: raise them only on purpose. */
const LIMITS = {
	/** The intro, before anything else. */
	entry: 10,
	/** All that has to arrive before the first room, without the photos. */
	app: 850,
	/** Any code or styles asked for later, such as a room. */
	later: 85,
	/** Any image, font or sound. */
	media: 80,
};

/** Stops the build if a part of the page has grown too much. */
export default function weightLimits(): Plugin {
	return {
		name: "amiibo-room-weight-limits",
		apply: "build",
		generateBundle(_options, bundle) {
			const files = Object.values(bundle);
			const app = appFiles(bundle);
			const isText = (name: string) => /\.(js|css|wasm)$/.test(name);
			const weigh = (file: (typeof files)[number]) =>
				(isText(file.fileName) ? brotliCompressSync(contentOf(file)) : contentOf(file)).length / 1024;

			const entry = files.filter((file) => file.type === "chunk" && file.isEntry);
			const parts = [
				{ name: "The intro", limit: LIMITS.entry, files: entry },
				{ name: "The application", limit: LIMITS.app, files: app },
				...files
					.filter((file) => !app.includes(file) && !entry.includes(file) && !file.fileName.endsWith(".html"))
					.map((file) => ({ name: file.fileName, limit: isText(file.fileName) ? LIMITS.later : LIMITS.media, files: [file] })),
			].map((part) => ({ ...part, weight: part.files.reduce((sum, file) => sum + weigh(file), 0) }));

			const tooHeavy = parts.filter(({ weight, limit }) => weight > limit);
			if (tooHeavy.length) {
				const lines = tooHeavy.map(({ name, weight, limit }) => `${name}: ${Math.round(weight)} kB, and the limit is ${limit} kB`);
				this.error(`Too heavy (see scripts/weightLimits.ts):\n${lines.join("\n")}`);
			}
			const [intro, whole] = parts;
			console.log(`Weight: intro ${Math.round(intro.weight)} of ${intro.limit} kB, application ${Math.round(whole.weight)} of ${whole.limit} kB`);
		},
	};
}
