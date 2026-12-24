import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const INLINE_SCRIPT = /<script>([\s\S]*?)<\/script>/g;

/** As the browser counts it: it reads every line break as a single character. */
const hashOf = (script: string) =>
	`'sha256-${createHash("sha256").update(script.replaceAll("\r\n", "\n")).digest("base64")}'`;

/**
 * Stops the build if an inline script is not in the Content-Security-Policy of
 * vercel.json: the browser would refuse to run it, but only once published.
 * It goes after prerender, which writes some of the pages.
 */
export default function securityPolicy(): Plugin {
	let [root, outDir] = ["", ""];
	return {
		name: "amiibo-room-security-policy",
		apply: "build",
		configResolved(config) {
			root = config.root;
			outDir = join(root, config.build.outDir);
		},
		closeBundle() {
			const settings = readFileSync(join(root, "vercel.json"), "utf8");
			const pages = readdirSync(outDir, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".html"));
			const missing = pages.flatMap((page) =>
				[...readFileSync(join(outDir, page), "utf8").matchAll(INLINE_SCRIPT)]
					.map(([, script]) => hashOf(script))
					.filter((hash) => !settings.includes(hash))
					.map((hash) => `${page}: ${hash}`)
			);
			if (missing.length) this.error(`Inline scripts missing in script-src, in vercel.json:\n${missing.join("\n")}`);
		},
	};
}
