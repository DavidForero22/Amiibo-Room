import { RARITIES } from "../../achievements/stamps/stamp";
import type { Rarity } from "../../achievements/catalogue";
import type { Sound } from "../../engine/sound";

const LIT = "#ffb046";
const PAPER = "#f6ead0";
/** How many bits come out of the icon. */
const BITS: Record<Rarity, number> = { bronze: 8, silver: 10, gold: 12, platinum: 16 };

/** Part of the flight in which the stamp only comes off the strip. */
const LIFT = 0.27;
const FLIGHT_MS = 860;

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

interface Target {
	button: HTMLElement;
	icon: HTMLElement;
	x: number;
	y: number;
	/** The name of the button is under its icon. */
	isNamed: boolean;
}

/** The button of the achievements, unless the map, the telescope or a window hides it. */
export const findTarget = (): Target | null => {
	const button = document.querySelector<HTMLElement>('.house-tools [data-tool="achievements"]');
	const icon = button?.querySelector<HTMLElement>(".house-tools-icon");
	const strip = icon?.offsetParent;
	if (!button || !icon || !strip) return null;
	// Not where the icon is seen: it may still be jumping
	const corner = strip.getBoundingClientRect();
	const x = corner.x + icon.offsetLeft + icon.offsetWidth / 2;
	const y = corner.y + icon.offsetTop + icon.offsetHeight / 2;
	const seen = document.elementsFromPoint(x, y).find((element) => !element.closest(".house-won"));
	if (!seen || !button.contains(seen)) return null;
	return { button, icon, x, y, isNamed: (button.querySelector("span")?.offsetHeight ?? 0) > 1 };
};

/** Dots and short strokes, taking turns around the icon. */
const burst = (layer: HTMLElement, { x, y, isNamed }: Target, rarity: Rarity) => {
	const colors = [LIT, PAPER, RARITIES[rarity].frame];
	const count = BITS[rarity];
	// All around, or leaving out the name under the icon
	const arc = isNamed ? 250 : 360;
	for (let i = 0; i < count; i++) {
		const isDot = i % 2 === 0;
		const width = isDot ? 4 : 2;
		const height = isDot ? 4 : 8;
		const turn = ((i + 0.5) / count) * arc - arc / 2;
		const reach = (isDot ? 27 : 22) + RARITIES[rarity].stars + Math.random() * 4;
		const bit = document.createElement("i");
		Object.assign(bit.style, {
			width: `${width}px`, height: `${height}px`, margin: `${-height / 2}px ${-width / 2}px`,
			borderRadius: `${width}px`, background: colors[i % 3],
		});
		layer.append(bit);
		const at = (distance: number, scale: number) =>
			`translate(${x}px, ${y}px) rotate(${turn}deg) translateY(${-distance}px) scale(${scale})`;
		bit.animate(
			[
				{ transform: at(11, 0.5), easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
				{ transform: at(reach, 1), offset: 0.55, easing: "ease-in" },
				{ transform: at(reach + 4, 0) },
			],
			{ duration: 560 + Math.random() * 160 }
		).onfinish = () => bit.remove();
	}
};

/** The icon takes the blow: it squashes, jumps and settles, and lets a few bits out. `turn` is the place of the achievement among the ones won in a row. */
export const land = (layer: HTMLElement, rarity: Rarity, turn: number, isCalm: boolean, sound?: Sound) => {
	const target = findTarget();
	if (!target) return;
	sound?.stampLanding(turn, isCalm);
	const { button, icon } = target;
	button.animate([{ color: LIT }, { color: LIT, offset: 0.55 }, {}], { duration: 1100, easing: "ease-out" });
	if (isCalm) return;
	const transformOrigin = "50% 92%";
	icon.getAnimations().forEach((animation) => animation.cancel());
	icon.animate(
		[
			{ transformOrigin, transform: "scale(1.32, 0.62)", easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" },
			{ transformOrigin, transform: "translateY(-11px) scale(0.88, 1.24)", offset: 0.26, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" },
			{ transformOrigin, transform: "scale(1.2, 0.8)", offset: 0.48, easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" },
			{ transformOrigin, transform: "translateY(-4px) scale(0.96, 1.08)", offset: 0.66, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" },
			{ transformOrigin, transform: "scale(1.06, 0.95)", offset: 0.83, easing: "ease-out" },
			{ transformOrigin, transform: "none" },
		],
		{ duration: 720 }
	);
	burst(layer, target, rarity);
};

/** A stamp comes off the strip, rises in an arc and drops into the icon. */
export const fly = (layer: HTMLElement, stamp: HTMLElement, to: Target, rarity: Rarity, turn: number, delay: number, sound?: Sound) => {
	const place = stamp.getBoundingClientRect();
	const { offsetWidth: width, offsetHeight: height } = stamp;
	const from = { x: place.x + place.width / 2, y: place.y + place.height / 2 };
	const start = { x: from.x - 8, y: from.y - 18 };
	const bend = { x: mix(from.x, to.x, 0.12), y: to.y - 150 };

	const frames = Array.from({ length: 41 }, (_, i) => {
		const time = i / 40;
		let x: number, y: number, size: number, turn: number;
		if (time < LIFT) {
			const lift = 1 - (1 - time / LIFT) ** 3;
			x = mix(from.x, start.x, lift);
			y = mix(from.y, start.y, lift);
			size = mix(1, 1.1, lift);
			turn = -6 * lift;
		} else {
			// Faster and faster, to hit the icon
			const past = (time - LIFT) / (1 - LIFT);
			const way = past * past * (1.7 - 0.7 * past);
			const curve = (axis: "x" | "y") =>
				(1 - way) ** 2 * start[axis] + 2 * (1 - way) * way * bend[axis] + way ** 2 * to[axis];
			x = curve("x");
			y = curve("y");
			size = mix(1.1, 20 / width, way ** 0.85);
			turn = mix(-6, 16, way);
		}
		return { transform: `translate(${x - width / 2}px, ${y - height / 2}px) rotate(${turn}deg) scale(${size})` };
	});

	const flying = stamp.cloneNode() as HTMLElement;
	flying.style.width = `${width}px`;
	flying.style.height = `${height}px`;
	const takeOff = () => {
		sound?.stampFlight(turn);
		layer.append(flying);
		stamp.style.visibility = "hidden";
		flying.animate(frames, { duration: FLIGHT_MS, fill: "forwards" }).onfinish = () => {
			flying.remove();
			land(layer, rarity, turn, false, sound);
		};
	};
	if (delay) setTimeout(takeOff, delay);
	else takeOff();
};
