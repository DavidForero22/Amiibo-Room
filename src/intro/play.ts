import { nameFont } from "./name";
import { PERIOD } from "./drive";
import { buildScene, SECONDS } from "./scene";
import { createStage } from "./stage";
import { introText } from "./text";

export interface Player {
	/** The page behind is ready: the van finds the pothole. */
	uncover: () => void;
	/** How much of it has loaded, from 0 to 1. */
	advance?: (loaded: number) => void;
}

/** The van is seen for at least this long. */
const SHORTEST_DRIVE = 0.3;
/** Only a long wait needs words. */
const PATIENCE = 2.5;
/** After a freeze of the page, the animation goes on from where it was. */
const LONGEST_STEP = 0.05;
/** The same as the transition of .intro. */
const FADE_MS = 200;

const COVER = `
	<div class="intro-name" aria-hidden="true"></div>
	<svg aria-hidden="true"></svg>
	<p role="status"></p>
	<button type="button"></button>`;

/** Covers the page with the animation until it ends or the person skips it. */
export const play = (onEnd: () => void): Player => {
	const text = introText();
	const cover = document.createElement("div");
	cover.className = "intro";
	cover.innerHTML = COVER;
	const skip = cover.querySelector("button")!;
	const note = cover.querySelector("p")!;
	skip.textContent = text.skip;
	document.body.append(cover);
	const page = document.getElementById("root")!;
	page.inert = true;

	let waited = 0;
	let last = performance.now();
	let frame = 0;
	let isReady = false;

	let drawn = buildScene(createStage(cover));
	let time = drawn.loopEnd - SHORTEST_DRIVE;

	const end = () => {
		cancelAnimationFrame(frame);
		window.removeEventListener("resize", resize);
		window.removeEventListener("keydown", onKey);
		page.inert = false;
		cover.remove();
		onEnd();
	};

	const leave = () => {
		if (cover.dataset.leaving) return;
		cover.dataset.leaving = "";
		setTimeout(end, FADE_MS);
	};

	const tick = (now: number) => {
		const step = Math.min(LONGEST_STEP, (now - last) / 1000);
		last = now;
		time += step;
		if (!isReady) {
			while (time >= drawn.loopEnd) time -= PERIOD;
			waited += step;
			if (waited > PATIENCE && !note.textContent) note.textContent = text.waiting;
		} else if (time > 0 && note.textContent) note.textContent = "";
		if (time >= SECONDS) return end();
		drawn.draw(time);
		frame = requestAnimationFrame(tick);
	};

	const resize = () => {
		drawn = buildScene(createStage(cover));
		drawn.draw(time);
	};

	const onKey = ({ key }: KeyboardEvent) => {
		if (key === "Escape" || key === " " || key === "Enter") leave();
	};

	skip.addEventListener("click", leave);
	window.addEventListener("keydown", onKey);
	window.addEventListener("resize", resize);
	drawn.draw(time);
	frame = requestAnimationFrame(tick);

	return {
		uncover: () => {
			// The name is measured, so its letters have to be there
			void nameFont().finally(() => {
				if (isReady || !cover.isConnected) return;
				isReady = true;
				resize();
			});
		},
	};
};
