import { clamp, lerp } from "../../../engine/math";
import { GLASS } from "./reflection";

const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from), 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Seconds from the last word: when it goes dark, and for how long somebody is there. */
const DARK = { from: 1.8, seen: 2.4, until: 5.4 };
const SWITCH_SECONDS = 0.045;

/**
 * Power of the lamps from each second on. Violent, but never more than three
 * flashes in a second: beyond that they can cause seizures (WCAG 2.3.1).
 */
const LAMPS = [[0.7, 0.25], [0.84, 0.99], [1.08, 0.1], [1.34, 0.85], [DARK.from, 0], [5.9, 0.35], [6.05, 0.1], [6.25, 0.99]] as const;
/** What the eyes get used to see in the dark. */
const GLOOM = 0.3;

export type Noise = "outage" | "buzz" | "clunk" | "stillness" | "mist";

/** What happens on writing the same word three times at night. */
export const APPARITION = {
	seconds: 9.6,
	/** The light is about to come back, and there is nobody. */
	goneAt: DARK.until + 0.2,
	/** The glass mists up on its own. */
	mistsFrom: 6.7,
	noises: [
		[0.05, "outage"], [0.7, "buzz"], [1.08, "buzz"], [DARK.from, "clunk"], [2, "stillness"], [DARK.until, "clunk"], [6.25, "buzz"], [6.7, "mist"],
	] as readonly (readonly [number, Noise])[],
	/** Power of the lamps, never complete while it lasts. `isCalm` dims them with no flashes. */
	powerAt(t: number, isCalm: boolean) {
		if (isCalm) return lerp(0.99, 0, smooth(ramp(t, 0.3, DARK.seen)) * (1 - smooth(ramp(t, DARK.until + 0.2, 6.8))));
		return LAMPS.reduce((power, [at, to]) => (t < at ? power : lerp(power, to, clamp((t - at) / SWITCH_SECONDS, 0, 1))), 0.99);
	},
	/** What can still be seen on the glass with the lamps out. */
	gloomAt: (t: number) => (t < DARK.until ? GLOOM * smooth(ramp(t, DARK.from + 0.15, DARK.seen + 0.1)) : 0),
	/** How much of the mist gives way to what is behind. */
	clearingAt: (t: number) => (t < DARK.until ? ramp(t, DARK.from, DARK.seen) * 0.3 : 0),
	isSeenAt: (t: number) => t > DARK.from && t < DARK.until,
};

/** Drawn this many times smaller, so that it has no edges. */
const BLUR = 24;

/** Somebody standing on the right. No face: only a place with less light. */
export const createShadow = () => {
	const { width, height } = GLASS;
	const canvas = document.createElement("canvas");
	canvas.width = width / BLUR;
	canvas.height = height / BLUR;
	const soft = canvas.getContext("2d")!;
	soft.scale(1 / BLUR, 1 / BLUR);
	soft.fillStyle = "#010304";
	soft.fill(new Path2D(
		"M640 900C648 640 668 520 752 478C770 466 770 450 764 430C726 380 740 268 806 266C872 268 884 380 846 430C840 450 842 466 860 478C940 520 958 640 966 900Z"
	));
	return (context: CanvasRenderingContext2D) => {
		context.save();
		context.imageSmoothingQuality = "high";
		for (const [x, y, alpha] of [[0, 0, 0.55], [-14, 6, 0.3], [14, -6, 0.3]]) {
			context.globalAlpha = alpha;
			context.drawImage(canvas, x, y, width, height);
		}
		context.restore();
	};
};
