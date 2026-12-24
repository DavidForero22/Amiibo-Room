import { dirname } from "node:path";
import { normalizePath, type Plugin } from "vite";

/** How Rapier unpacks its engine, written as text inside its code. */
const UNPACKED = /\w+\.toByteArray\("[A-Za-z0-9+/=]{100000,}"\)\.buffer/g;

/**
 * Takes the physics engine out of the code of Rapier, into the .wasm file that
 * its package also brings. It weighs a quarter less, is compiled while it
 * arrives and does not have to be read as text.
 */
export default function rapierWasm(): Plugin {
	return {
		name: "amiibo-room-rapier-wasm",
		apply: "build",
		enforce: "pre",
		transform(code, id) {
			if (!/@dimforge[\\/]rapier3d-compat[\\/]rapier\.mjs$/.test(id)) return;
			if (code.match(UNPACKED)?.length !== 1) this.error("Rapier has changed how it holds its engine: check scripts/rapierWasm.ts");
			const file = `${normalizePath(dirname(id))}/rapier_wasm3d_bg.wasm?url`;
			return { code: `import engineUrl from ${JSON.stringify(file)};\n${code.replace(UNPACKED, "fetch(engineUrl)")}`, map: null };
		},
	};
}
