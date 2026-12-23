import { BLUEPRINT, drawBlueprint, START_BOX } from "./blueprint";
import { easeInOut, lerp, progress } from "./easing";
import { nameFont } from "./name";
import type { Player } from "./play";
import { introText } from "./text";
import "./reload.css";

/** Only a long wait needs words. */
const PATIENCE_MS = 2500;
/** The bar reaches what has loaded in this time. */
const STEP_MS = 260;
/** In seconds: the room is seen in its box, and then grows. */
const APPEAR = 0.14;
const GROW = { from: 0.1, to: 0.72 };
/** After a freeze of the page, the animation goes on from where it was. */
const LONGEST_STEP = 0.04;
/** But a slow device skips frames rather than make one wait: it never ends later than this. */
const LONGEST_DELAY = 0.5;
/** The same as the transition of .intro. */
const FADE_MS = 200;

const COVER = `
	<div class="reload">
		<svg viewBox="0 0 ${BLUEPRINT.width} ${BLUEPRINT.height}" aria-hidden="true">${drawBlueprint()}</svg>
		<div class="reload-name" aria-hidden="true">Amiibo Room<div class="reload-fill"><span>Amiibo Room</span></div></div>
	</div>
	<p role="status"></p>`;

/** The name fills up like a bar. Both parts move on the compositor, so it goes on while the page is busy. */
const createBar = (cover: HTMLElement) => {
	const fill = cover.querySelector<HTMLElement>(".reload-fill")!;
	const text = fill.querySelector("span")!;
	let running: Animation[] = [];
	let [from, to] = [0, 0];
	/** When it began to be seen moving. */
	let start: number | null = null;
	let frame = 0;

	/**
	 * How full it is on screen. Asking for its style would not do: while the page
	 * is busy the bar moves on, but the style is still that of the last frame, and
	 * the bar would go back.
	 */
	const current = () => (start === null ? from : lerp(from, to, progress(performance.now(), start, start + STEP_MS)));

	return {
		/** It never goes back. @returns when it gets there. */
		fillTo: (loaded: number) => {
			const now = current();
			[from, to] = [now, Math.max(now, to, loaded)];
			start = null;
			// The text goes the opposite way to its window, so it stays still
			const next = [{ element: fill, sign: -1 }, { element: text, sign: 1 }].map(({ element, sign }) =>
				element.animate(
					[from, to].map((at) => ({ transform: `translateX(${sign * (1 - at) * 100}%)` })),
					{ duration: STEP_MS, fill: "forwards" }
				)
			);
			running.forEach((animation) => animation.cancel());
			running = next;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame((time) => {
				start = time;
				next.forEach((animation) => (animation.startTime = time));
			});
			return next[0].finished;
		},
	};
};

/** Opens the house from its box in the drawing to the whole screen. */
const openHouse = (house: HTMLElement, from: DOMRect, onEnd: () => void) => {
	const frame = document.createElement("div");
	frame.className = "reload-frame";
	document.body.append(frame);
	house.classList.add("reload-house");

	let time = 0;
	const start = performance.now();
	let last = start;
	const tick = (now: number) => {
		time = Math.max(time + Math.min(LONGEST_STEP, (now - last) / 1000), (now - start) / 1000 - LONGEST_DELAY);
		last = now;
		const { innerWidth, innerHeight } = window;
		const t = easeInOut(progress(time, GROW.from, GROW.to));
		if (t >= 1) {
			frame.remove();
			house.classList.remove("reload-house");
			house.removeAttribute("style");
			return onEnd();
		}
		const width = from.width * (innerWidth / from.width) ** t;
		const height = from.height * (innerHeight / from.height) ** t;
		const middle = (start: number, size: number, screen: number, now: number, first: number) =>
			lerp(screen / 2, start + size / 2, (screen - now) / (screen - first));
		const x = middle(from.x, from.width, innerWidth, width, from.width);
		const y = middle(from.y, from.height, innerHeight, height, from.height);
		const scale = Math.max(width / innerWidth, height / innerHeight);
		const hidden = [(innerHeight - height / scale) / 2, (innerWidth - width / scale) / 2];
		house.style.opacity = String(progress(time, 0, APPEAR));
		house.style.clipPath = `inset(${hidden[0]}px ${hidden[1]}px)`;
		house.style.transform = `translate(${x - innerWidth / 2}px, ${y - innerHeight / 2}px) scale(${scale})`;
		frame.style.cssText = `left:${x - width / 2}px;top:${y - height / 2}px;width:${width}px;height:${height}px`;
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
};

/** Covers a reload with the plan of the house, until the page behind can be seen. */
export const playReload = (onEnd: () => void): Player => {
	const cover = document.createElement("div");
	cover.className = "intro";
	cover.innerHTML = COVER;
	document.body.append(cover);
	const page = document.getElementById("root")!;
	page.inert = true;
	// Its letters would change width halfway
	void nameFont().finally(() => (cover.dataset.named = ""));

	const bar = createBar(cover);
	const waiting = setTimeout(() => (cover.querySelector("p")!.textContent = introText().waiting), PATIENCE_MS);
	let isReady = false;

	const end = () => {
		page.inert = false;
		cover.remove();
		onEnd();
	};

	const open = () => {
		const house = document.querySelector<HTMLElement>(".house:not(:has(> .house-cover))");
		if (!house || document.documentElement.dataset.motion === "reduce") {
			cover.dataset.leaving = "";
			return void setTimeout(end, FADE_MS);
		}
		const drawing = cover.querySelector("svg")!;
		const { x, y, width } = drawing.getBoundingClientRect();
		const scale = width / BLUEPRINT.width;
		openHouse(
			house,
			new DOMRect(x + START_BOX.x * scale, y + START_BOX.y * scale, START_BOX.width * scale, START_BOX.height * scale),
			end
		);
	};

	return {
		advance: (loaded) => {
			// The next one cancels it
			if (!isReady) bar.fillTo(loaded).catch(() => {});
		},
		uncover: () => {
			if (isReady) return;
			isReady = true;
			clearTimeout(waiting);
			void bar.fillTo(1).then(open);
		},
	};
};
