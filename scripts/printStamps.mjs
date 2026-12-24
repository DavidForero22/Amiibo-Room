/**
 * Prints the stamps of all the achievements in src/house/achievements/stamps/printed, one to a file.
 * To be run after adding or changing one: `npm run stamps`.
 *
 * Drawing them all on the page, with their inks and their wear, makes it stutter:
 * images do not. They are made with Edge or Chrome, or the browser in BROWSER.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";

const OUT = "src/house/achievements/stamps/printed";
const QUALITY = 82;
/** Pixels for each unit of the drawing. */
const SCALE = 2;
/** To a row, while they are being printed. */
const COLUMNS = 14;
const BROWSERS = [
	process.env.BROWSER,
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Google/Chrome/Application/chrome.exe",
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/usr/bin/google-chrome",
	"/usr/bin/chromium",
];

const browser = BROWSERS.find((path) => path && existsSync(path));
if (!browser) throw new Error("No browser found: give its path in BROWSER");

let html = "";
const server = await createServer({
	configFile: false,
	logLevel: "error",
	optimizeDeps: { noDiscovery: true },
	plugins: [
		{
			name: "stamp-sheet",
			configureServer: ({ middlewares }) => {
				middlewares.use("/stamp-sheet", (_, response) => response.setHeader("content-type", "text/html; charset=utf-8").end(html));
			},
		},
	],
});
const profile = mkdtempSync(join(tmpdir(), "stamps-"));
let child;

try {
	const { drawStamp, STAMP } = await server.ssrLoadModule("/src/house/achievements/stamps/stamp.ts");
	const { ACHIEVEMENT_IDS } = await server.ssrLoadModule("/src/house/achievements/catalogue.ts");
	const [width, height] = [STAMP.width * SCALE, STAMP.height * SCALE];
	html = `<!DOCTYPE html><style>
		@font-face { font-family: "Anybody Variable"; src: url(/node_modules/@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2); font-weight: 100 900; }
		body { margin: 0; display: grid; grid-template-columns: repeat(${COLUMNS}, ${width}px); }
		svg { display: block; width: ${width}px; height: ${height}px; }
	</style>${ACHIEVEMENT_IDS.map((id) => `<svg viewBox="0 0 ${STAMP.width} ${STAMP.height}">${drawStamp(id, id)}</svg>`).join("")}`;
	await server.listen(0);

	child = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"]);
	const port = await new Promise((resolve, reject) => {
		child.stderr.on("data", (text) => {
			const found = /127\.0\.0\.1:(\d+)/.exec(text);
			if (found) resolve(found[1]);
		});
		child.on("exit", () => reject(new Error("The browser closed")));
		setTimeout(() => reject(new Error("The browser does not answer")), 20_000).unref();
	});
	const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
	const socket = new WebSocket(pages.find(({ type }) => type === "page").webSocketDebuggerUrl);
	await new Promise((resolve) => socket.addEventListener("open", resolve));
	const waiting = new Map();
	const send = (method, params = {}) =>
		new Promise((resolve) => {
			waiting.set(waiting.size + 1, resolve);
			socket.send(JSON.stringify({ id: waiting.size, method, params }));
		});
	const loaded = new Promise((resolve) =>
		socket.addEventListener("message", ({ data }) => {
			const { id, method, result } = JSON.parse(data);
			waiting.get(id)?.(result);
			if (method === "Page.loadEventFired") resolve();
		})
	);

	await send("Page.enable");
	await send("Emulation.setDeviceMetricsOverride", {
		width: width * COLUMNS, height: height * Math.ceil(ACHIEVEMENT_IDS.length / COLUMNS), deviceScaleFactor: 1, mobile: false,
	});
	// The bites of the edge stay transparent
	await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
	await send("Page.navigate", { url: `http://localhost:${server.httpServer.address().port}/stamp-sheet` });
	await loaded;
	await send("Runtime.evaluate", { expression: "document.fonts.load('850 17px \"Anybody Variable\"').then(() => new Promise(requestAnimationFrame))", awaitPromise: true });
	mkdirSync(OUT, { recursive: true });
	let weight = 0;
	for (const [index, id] of ACHIEVEMENT_IDS.entries()) {
		const clip = { x: (index % COLUMNS) * width, y: Math.floor(index / COLUMNS) * height, width, height, scale: 1 };
		const { data } = await send("Page.captureScreenshot", { format: "webp", quality: QUALITY, clip });
		const image = Buffer.from(data, "base64");
		weight += image.length;
		writeFileSync(join(OUT, `${id}.webp`), image);
	}
	// Those of achievements that no longer exist
	for (const file of readdirSync(OUT)) if (!ACHIEVEMENT_IDS.includes(file.replace(/\.webp$/, ""))) rmSync(join(OUT, file));
	console.log(`${OUT}: ${ACHIEVEMENT_IDS.length} stamps, ${Math.round(weight / 1024)} kB`);
	// It closes by itself all of its processes, which hold on to the profile
	await Promise.race([send("Browser.close"), new Promise((resolve) => setTimeout(resolve, 1000))]);
	socket.close();
} finally {
	child?.kill();
	try {
		rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
	} catch {
		// Still in use: the system empties its temporary folder
	}
}
process.exit();
