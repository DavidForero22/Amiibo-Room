import { ACHIEVEMENTS, type AchievementId } from "../../achievements/catalogue";
import type { Sound } from "../../engine/sound";
import { findTarget, fly, land } from "./stampFlight";

/** From one stamp leaving to the next. */
const STEP_MS = 120;
/** The same when they only make room for others. */
const ROOM_STEP_MS = 90;

const stampsOf = (strip: HTMLElement) => [...strip.querySelectorAll<HTMLElement>(".house-won-stamp")];
const labelOf = (strip: HTMLElement) => strip.querySelector<HTMLElement>(".house-won-label")!;

/** Also when it is cut short: whoever waits looks at whether it still matters. */
const end = (animation: Animation) => animation.finished.then(() => {}, () => {});

const dimRays = (strip: HTMLElement) =>
	strip
		.querySelector(".house-won-rays")
		?.animate([{}, { opacity: 0, transform: "scale(0.35)" }], { duration: 260, easing: "ease-in", fill: "forwards" });

/** Who is on the move: `first` is the place of the first of `ids` among the ones won in a row. */
interface Leaving {
	ids: readonly AchievementId[];
	first: number;
}

/** Some stamps go to their button. If it is out of sight, they stay on the strip, or fade to make room. */
const sendOff = (
	layer: HTMLElement, stamps: HTMLElement[], { ids, first }: Leaving, step: number, isMakingRoom: boolean, sound?: Sound
) => {
	const target = findTarget();
	ids.forEach((id, i) => {
		if (target) fly(layer, stamps[i], target, ACHIEVEMENTS[id].rarity, first + i, i * step, sound);
		else if (isMakingRoom) stamps[i].animate([{}, { opacity: 0 }], { duration: 200, fill: "forwards" });
	});
};

/** The paper comes pulled from its far end: the near one lags a little, and settles. */
export const arrive = (strip: HTMLElement, isCalm: boolean) =>
	end(
		isCalm
			? strip.animate([{ opacity: 0 }, { opacity: 1 }], 200)
			: strip.animate(
				[
					{ transform: "translateX(104%) rotate(2.4deg)", easing: "cubic-bezier(0.3, 0.5, 0.35, 1)" },
					{ transform: "translateX(-16px) rotate(-1.1deg)", offset: 0.58, easing: "ease-in-out" },
					{ transform: "translateX(3px) rotate(0.35deg)", offset: 0.8, easing: "ease-in-out" },
					{ transform: "none" },
				],
				940
			)
	);

/**
 * Makes room for more stamps: the oldest ones (`gone`) leave, and the strip
 * goes in until only the others are seen, already with the size they will have.
 */
export const tuck = async (
	strip: HTMLElement, layer: HTMLElement, gone: Leaving, count: number, isCalm: boolean, sound?: Sound
) => {
	if (isCalm) {
		if (gone.ids.length) land(layer, ACHIEVEMENTS[gone.ids[0]].rarity, gone.first, true, sound);
		return;
	}
	const stamps = stampsOf(strip);
	const label = labelOf(strip).offsetWidth;
	const width = stamps[0].offsetWidth;
	const { stamps: before } = strip.dataset;
	strip.dataset.stamps = String(count);
	const size = stamps[0].offsetWidth / width;
	strip.dataset.stamps = before;

	dimRays(strip);
	sendOff(layer, stamps, gone, ROOM_STEP_MS, true, sound);
	await end(
		strip.animate([{}, { transform: `translateX(${label * size - hiddenPart(strip)}px) scale(${size})` }], {
			duration: 300, delay: gone.ids.length && 70 + (gone.ids.length - 1) * ROOM_STEP_MS, easing: "cubic-bezier(0.5, 0, 0.7, 0.6)", fill: "forwards",
		})
	);
};

/** How much of its end is always out of the screen. */
const hiddenPart = (strip: HTMLElement) => -parseFloat(getComputedStyle(strip).right);

/** It comes out again, with `added` new stamps before the label. */
export const comeOut = (strip: HTMLElement, added: number, isCalm: boolean) => {
	if (isCalm) return;
	const tucked = strip.getAnimations();
	const [stamp] = stampsOf(strip);
	const from = labelOf(strip).offsetWidth - hiddenPart(strip) + added * (stamp.offsetWidth - 1);
	const out = strip.animate(
		[
			{ transform: `translateX(${from}px)`, easing: "cubic-bezier(0.3, 0.5, 0.35, 1)" },
			{ transform: "translateX(-13px) rotate(-0.6deg)", offset: 0.62, easing: "ease-in-out" },
			{ transform: "translateX(3px) rotate(0.2deg)", offset: 0.82, easing: "ease-in-out" },
			{ transform: "none" },
		],
		760
	);
	tucked.forEach((animation) => animation instanceof CSSTransition || animation.cancel());
	return end(out);
};

/** Its stamps leave one by one, and then the strip gathers itself and is pulled back where it came from. */
export const leave = (strip: HTMLElement, layer: HTMLElement, shown: Leaving, isCalm: boolean, sound?: Sound) => {
	strip.style.pointerEvents = "none";
	if (isCalm) {
		return end(strip.animate([{}, { opacity: 0 }], { duration: 200, fill: "forwards" })).then(() =>
			land(layer, ACHIEVEMENTS[shown.ids[0]].rarity, shown.first, true, sound)
		);
	}
	dimRays(strip);
	sendOff(layer, stampsOf(strip), shown, STEP_MS, false, sound);
	return end(
		strip.animate(
			[
				{ transform: "none", easing: "cubic-bezier(0.3, 0, 0.4, 1)" },
				{ transform: "translateX(-14px) rotate(-0.8deg)", offset: 0.36, easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" },
				{ transform: "translateX(104%) rotate(1.6deg)" },
			],
			{ duration: 560, delay: 190 + (shown.ids.length - 1) * STEP_MS, fill: "forwards" }
		)
	);
};
