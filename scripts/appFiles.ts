import type { Rollup } from "vite";

/** The physics engine, that scripts/rapierWasm.ts takes out of the code. */
const isPhysics = (file: Rollup.OutputAsset | Rollup.OutputChunk) => file.type === "asset" && file.fileName.endsWith(".wasm");

/** What has to arrive after the intro before the house can start: the application, its libraries and the physics. */
export const appFiles = (bundle: Rollup.OutputBundle) => {
	const files = Object.values(bundle);
	const app = files.find((file) => file.type === "chunk" && file.isDynamicEntry && file.name === "mount");
	const found = new Set<string>();
	const follow = (name: string) => {
		const file = bundle[name];
		// The entry is already there when the rest is asked for
		if (found.has(name) || file?.type !== "chunk" || file.isEntry) return;
		found.add(name);
		file.imports.forEach(follow);
	};
	if (app) follow(app.fileName);
	return files.filter((file) => found.has(file.fileName) || isPhysics(file));
};

export const contentOf = (file: Rollup.OutputAsset | Rollup.OutputChunk) =>
	Buffer.from(file.type === "chunk" ? file.code : file.source);
