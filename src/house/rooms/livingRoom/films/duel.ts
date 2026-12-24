import { lerp } from "../../../engine/math";
import type { Context, Film, Projection } from "./film";
import { curved, faded, H, line, oval, place, rect, scatter, shape, sky, slowDown, smooth, span, title, TURN, W, within } from "./ink";
import { act, blend, drawPerson, pose, walk, type Look, type Pose } from "./person";

/** Two gunmen, a clock about to strike five, and one of them who does not get up again: each time, whoever has less luck. */

/** When each shot starts, in seconds. */
const OVER_THE_SHOULDER = 4.4;
const EYES = 6.4;
const CLOCK = 9;
const DRAW = 10.4;

const FLOOR = 184;
const SIZE = 1.42;
const PLACES = [60, 196] as const;

const speedUp = (t: number) => t * t;

const hatInProfile = (color: string, band: string) => (context: Context) => {
	oval(context, 0.6, -14.6, 13.5, 2.1, color, -0.04);
	curved(context, color, () => {
		context.moveTo(-6.6, -14.5);
		context.quadraticCurveTo(-6.6, -24, -2.4, -22.6);
		context.quadraticCurveTo(0.6, -21, 3.6, -22.8);
		context.quadraticCurveTo(7.6, -23.4, 7.6, -14.5);
	});
	rect(context, -6.6, -17, 14.2, 2, band);
};

const hatFromFront = (color: string, band: string) => (context: Context) => {
	oval(context, 0, -14.4, 14, 3, color);
	curved(context, color, () => {
		context.moveTo(-7.4, -14.5);
		context.quadraticCurveTo(-7, -24.5, -3, -23.4);
		context.quadraticCurveTo(0, -21.6, 3, -23.4);
		context.quadraticCurveTo(7, -24.5, 7.4, -14.5);
	});
	shape(context, band, -7.3, -17.4, 7.3, -17.4, 7.4, -15.2, -7.4, -15.2);
};

const hair = (color: string) => (context: Context) => oval(context, -1.4, -10.6, 7.6, 8, color);

const fringe = (color: string) => (context: Context) =>
	curved(context, color, () => {
		context.moveTo(-6.6, -8);
		context.quadraticCurveTo(-8, -18.6, 1, -18.4);
		context.quadraticCurveTo(7.4, -18, 7.4, -13.4);
		context.quadraticCurveTo(2, -15.4, -1.6, -13);
		context.quadraticCurveTo(-2.4, -9, -4, -7);
	});

const scarf = (color: string) => (context: Context) => shape(context, color, -4, -17, 5, -17, 3, -11, -2, -13);

const drawGun = (context: Context) => {
	rect(context, 0, -2.2, 9, 2.2, "#23201f");
	shape(context, "#6b3a1c", -1, -1, 2.4, -1, 1, 5, -2.4, 4);
};

const GUNMEN: readonly (Look & { hat: (context: Context) => void })[] = [
	{
		top: "#2d4468", legs: "#1c2436", far: "#17203a", coat: "#233554", skin: "#e8b98a", shoe: "#120d12",
		hat: hatInProfile("#141a2e", "#8a9ac0"), dress: scarf("#d8c26a"), hair: hair("#5a3420"), fringe: fringe("#6b3f26"),
	},
	{
		top: "#7c2530", legs: "#38181c", far: "#4a141c", coat: "#5e1a24", skin: "#d99a6a", shoe: "#120a0a",
		hat: hatInProfile("#2c0d10", "#c98a4a"), dress: scarf("#e8dcc0"), hair: hair("#1a1010"), fringe: fringe("#2a1a16"),
	},
];

/** The blue one from behind, with the coat open and the hand next to the holster. */
const blueFromBehind = (wind: number): Look => {
	const blown = Math.sin(wind) * 1.1;
	return {
		isFrontal: true, hasNoFace: true, top: "#2d4468", legs: "#1c2436", skin: "#e8b98a", shoe: "#120d12",
		hat: hatFromFront("#141a2e", "#8a9ac0"),
		fringe: (context) => {
			oval(context, 0, -10.4, 7.6, 7.9, "#5a3420");
			shape(context, "#5a3420", -6, -7, 6, -7, 4.4, -1.4, -4.4, -1.4);
			for (const side of [-1, 1]) oval(context, side * 7.3, -9, 1.3, 2, "#e8b98a");
		},
		dress: (context) => {
			shape(
				context, "#233554", -5, -2, 5, -2, 9.5 + blown, 17, 1.4 + blown * 0.6, 18, 0.2, 5, -1 + blown * 0.6, 18, -9.5 + blown, 17
			);
			line(context, "#1b2a44", 0.5, 0, -14, 0.1, 5);
			line(context, "#1b2a44", 0.5, -6.5, -12.5, -2, -11, 2, -11, 6.5, -12.5);
			shape(context, "#d8c26a", -4.4, -18, 4.4, -18, 0, -12.6);
			place(context, 0, 0, 1, 0.06, () => {
				rect(context, -5.4, -2.2, 11, 2.2, "#3a2414");
				for (let i = 0; i < 6; i++) rect(context, -4.6 + i * 1.5, -1.7, 0.6, 1.2, "#d9a441");
			});
			shape(context, "#6b3a1c", 4.4, -1, 8.6, -1.4, 8.4, 9, 5.8, 9.6);
			shape(context, "#4a2612", 4.4, 2, 8.6, 1.6, 8.6, 2.8, 4.5, 3.2);
			shape(context, "#2a1810", 5.6, -5.4, 8, -5.8, 8.2, -0.8, 5.4, -0.6);
		},
	};
};

/** The red one from the front, without blinking. */
const redFromFront = (wind: number): Look => {
	const blown = Math.sin(wind) * 1.4;
	return {
		isFrontal: true, mood: "stern", top: "#7c2530", legs: "#38181c", skin: "#d99a6a", shoe: "#120a0a",
		hat: hatFromFront("#2c0d10", "#c98a4a"),
		hair: (context) => oval(context, 0, -10.4, 8, 7.8, "#1a1010"),
		dress: (context) => {
			for (const side of [-1, 1]) {
				shape(context, "#5e1a24", side * 6.4, -3, side * 2.6, -3, side * 4, 13, side * 10.5 + blown, 14);
			}
			shape(context, "#e8dcc0", -3.4, -18, 3.4, -18, 1, -11, -1, -11);
			rect(context, -5, -2, 10, 2, "#3a2414");
			rect(context, -1.2, -2.3, 2.4, 2.6, "#d9a441");
			shape(context, "#6b3a1c", -8.4, -1, -5, -1, -5.4, 7, -7.8, 7);
		},
	};
};

const READY = pose([0, -25], 0.05, 0, [-0.35, 0.86], [-0.12, 0.8], [-8, -2], [8, -2]);
const TENSE = pose([-0.5, -24], 0.12, 0.04, [-0.5, 0.86], [-0.2, 0.72], [-9, -2], [8, -2]);
const AIMING = pose([-1, -24], -0.03, 0.02, [-0.7, 0.85], [1.52, 0.98], [-9, -2], [8, -2]);
const RECOIL = pose([-2.4, -24.2], -0.14, 0, [-0.8, 0.85], [2, 0.84], [-9, -2], [8, -2]);
const LOWERED = pose([0, -25.2], 0.03, 0.12, [-0.2, 0.9], [0.5, 0.86], [-8, -2], [7, -2]);
const HAT_TIP = pose([0, -25.2], 0, -0.1, [-0.2, 0.9], [2.55, 0.72], [-8, -2], [7, -2]);
const HIT = pose([-3.6, -23.8], -0.3, -0.25, [0.9, 0.48], [1.05, 0.8], [-9, -2], [8, -2, -0.2]);
const SWAYING = pose([-5, -21.4], 0.16, 0.3, [0.7, 0.5], [0.5, 0.86], [-14, -2], [4, -2]);
const KNEELING = pose([-5, -11.5], 0.1, 0.45, [0.6, 0.55], [0.15, 0.94], [-17, -2, 0.9], [-13, -2, 0.9]);
const TOPPLING = pose([-4.6, -11], 0.55, 0.5, [0.7, 0.6], [0.3, 0.95], [-18, -2, 1], [-14, -2, 1]);
const FLAT = pose([-3, -5], 1.5, 0.12, [2.75, 0.9], [2.1, 0.62], [-27, -3, 1.3], [-25, -2, 1.3]);

const drawStreet = (context: Context, seconds: number, zoom: number) => {
	sky(context, 142, "#c2453a", "#ee8a3e", "#ffd58a");
	oval(context, 128, 124, 44, 44, "#fff0bc");
	faded(context, 0.25, () => oval(context, 128, 124, 66, 66, "#fff0bc"));
	for (let i = 0; i < 3; i++) {
		faded(context, 0.5, () => oval(context, ((i * 110 + seconds * 3) % 340) - 40, 34 + i * 17, 50, 3.4, "#ffc58a"));
	}
	shape(context, "#b4503a", 60, 142, 66, 104, 92, 101, 98, 142);
	shape(context, "#a04434", 166, 142, 172, 112, 206, 108, 212, 142);
	rect(context, 0, 140, W, 60, "#c57a42");
	shape(context, "#d99455", 70, 140, 186, 140, 256, 200, 0, 200);
	rect(context, 0, 140, W, 2, "#8f4a2c");
	place(context, 128, 142, 1 + zoom * 0.12, 0, () => {
		context.translate(-128, -142);
		drawSaloon(context);
		drawBarn(context);
		drawTower(context);
	});
};

const drawSaloon = (context: Context) => {
	rect(context, -30, 66, 72, 84, "#59291f");
	rect(context, -30, 58, 78, 10, "#3a1812");
	for (let i = 0; i < 6; i++) rect(context, -28 + i * 12, 68, 1.4, 80, "#4a2019");
	rect(context, 4, 106, 22, 44, "#1d0c09");
	for (const door of [0, 1]) rect(context, 5 + door * 11, 116, 9, 18, "#7a4428");
	rect(context, 2, 78, 26, 14, "#e8a84a");
	shape(context, "#3a1812", -30, 98, 54, 98, 60, 103, -30, 103);
	for (const post of [50, 30]) rect(context, post, 103, 3, 47, "#3a1812");
};

const drawBarn = (context: Context) => {
	rect(context, 216, 70, 70, 80, "#4f2520");
	rect(context, 210, 62, 80, 9, "#34140f");
	rect(context, 228, 108, 20, 42, "#1d0c09");
	rect(context, 226, 82, 24, 14, "#2a100c");
};

const drawTower = (context: Context) => {
	rect(context, 194, 60, 22, 90, "#6b352a");
	shape(context, "#34140f", 190, 62, 205, 40, 220, 62);
	oval(context, 205, 74, 7.5, 7.5, "#f3e3c8");
	line(context, "#1a0d0a", 1.2, 205, 74, 205, 69);
	line(context, "#1a0d0a", 1.4, 205, 74, 207.5, 78);
};

const drawTumbleweed = (context: Context, x: number, y: number, size: number, turn: number) =>
	place(context, x, y, size, turn, () => {
		for (let i = 0; i < 7; i++) {
			context.strokeStyle = i % 2 ? "#7a4a22" : "#96602e";
			context.lineWidth = 1.4;
			context.beginPath();
			context.ellipse(0, 0, 11, 4 + (i % 3) * 2, i * 0.46, 0, TURN);
			context.stroke();
		}
	});

/** What a body raises when it hits the ground. `gone` goes from 0 to 1. */
const drawDust = (context: Context, x: number, gone: number, puffs = 6) => {
	for (let i = 0; i < puffs; i++) {
		faded(context, 0.55 * (1 - gone), () =>
			oval(
				context, x + (i - puffs / 2 + 0.5) * 9 * (0.5 + gone * 1.4), FLOOR - gone * (5 + scatter(i) * 9),
				5 + gone * 9, 3 + gone * 6, "#e9bd84"
			)
		);
	}
};

const drawOverTheShoulder = (context: Context, seconds: number) => {
	const since = seconds - OVER_THE_SHOULDER;
	drawStreet(context, seconds, 1);
	drawTumbleweed(context, 96 + since * 30, 158 - Math.abs(Math.sin(since * 4)) * 8, 0.6, since * 4);
	faded(context, 0.3, () => oval(context, 186, 165, 13, 2.4, "#4a1f12"));
	const waiting = pose([0, -24.4], 0, 0, [0.42, 0.8], [0.42, 0.8], [-7, -2], [7, -2]);
	drawPerson(context, 186, 164, 0.66 + since * 0.02, 1, waiting, redFromFront(seconds * 5));
	const closer = since * 0.5;
	const twitch = Math.sin(since * 13) * (since % 0.9 < 0.35 ? 0.07 : 0.012);
	const breath = Math.sin(since * 2.6) * 0.1;
	const itching = pose([0, -24.4 + breath], 0.02, -0.02, [0.36, 0.84], [0.5 + twitch, 0.8], [-8, -2], [8, -2]);
	drawPerson(context, 74 - closer * 2, 272 + closer, 4.3 + closer * 0.06, 1, itching, blueFromBehind(seconds * 5));
};

interface Eyes {
	y: number;
	skin: string;
	shade: string;
	brow: string;
	iris: string;
	/** Which way it looks. */
	side: 1 | -1;
}

const drawEye = (context: Context, x: number, right: boolean, since: number, { shade, brow, iris, side }: Eyes) => {
	const isBlinking = side > 0 && since > 0.75 && since < 0.87;
	const open = lerp(13, 6.5, smooth(span(since, 0.2, 2))) * (isBlinking ? 0.1 : 1);
	const look = x + side * 3 + Math.sin(since * 2.1 + side) * 2.4;
	context.save();
	context.beginPath();
	context.moveTo(x - 27, 57);
	context.quadraticCurveTo(x, 57 - open * 2, x + 27, 57);
	context.quadraticCurveTo(x, 57 + open * 1.7, x - 27, 57);
	context.clip();
	rect(context, x - 30, 20, 60, 70, "#fbf0d8");
	oval(context, look, 57, 10, 10.5, iris);
	oval(context, look, 57, 5, 5.4, "#0d0808");
	oval(context, look - 3, 53.6, 1.9, 1.9, "#fff");
	rect(context, x - 30, 20, 60, 34 - open * 0.4, "rgba(40,10,10,.28)");
	context.restore();
	line(context, "#3a1a12", 2.2, x - 27, 56, x - 10, 57 - open * 0.9, x + 10, 57 - open * 0.9, x + 27, 56);
	line(context, brow, 6.5, x - 29, 41 + (right ? 7 : -3), x, 39, x + 29, 41 + (right ? -3 : 7));
	const outwards = right ? 1 : -1;
	line(context, shade, 1.6, x + outwards * 30, 58, x + outwards * 40, 54);
	line(context, shade, 1.6, x - 18, 72, x, 75, x + 18, 72);
};

const drawEyes = (context: Context, seconds: number) => {
	const since = seconds - EYES;
	const faces: Eyes[] = [
		{ y: 0, skin: "#e8b98a", shade: "#c98f62", brow: "#141a2e", iris: "#3f6f96", side: 1 },
		{ y: 102, skin: "#d99a6a", shade: "#b0713f", brow: "#2c0d10", iris: "#6b4a22", side: -1 },
	];
	for (const face of faces) {
		const { y, skin, shade, brow, side } = face;
		within(context, 0, y, W, 98, () => {
			context.translate(128, y + 56);
			context.scale(1 + since * 0.06, 1 + since * 0.06);
			context.translate(-128 + side * lerp(9, -5, since / (CLOCK - EYES)), -56);
			rect(context, -30, 0, 320, 110, skin);
			shape(context, shade, 112, 52, 120, 110, 156, 110, 144, 52);
			shape(context, shade, -30, 22, 290, 22, 290, 36, 128, 46, -30, 36);
			drawEye(context, 74, false, since, face);
			drawEye(context, 182, true, since, face);
			shape(context, brow, -30, -6, 290, -6, 290, 18, 128, 27, -30, 18);
			const drop = (since * 0.42 + (side > 0 ? 0 : 0.35)) % 1;
			faded(context, 1 - span(drop, 0.85, 1), () => oval(context, side > 0 ? 218 : 34, 34 + drop * 54, 2.6, 4 + drop * 2, "#d4efff"));
		});
	}
	rect(context, 0, 98, W, 4, "#120807");
};

const drawClock = (context: Context, seconds: number) => {
	const since = seconds - CLOCK;
	const struck = since - 0.45;
	const hand = (color: string, width: number, angle: number, length: number, from = 0) =>
		line(
			context, color, width, 128 + Math.sin(angle) * from, 112 - Math.cos(angle) * from,
			128 + Math.sin(angle) * length, 112 - Math.cos(angle) * length
		);
	sky(context, H, "#b03a34", "#ee8a3e", "#ffd58a");
	shape(context, "#34140f", 40, 60, 128, -40, 216, 60);
	rect(context, 54, 56, 148, 150, "#6b352a");
	for (let i = 0; i < 7; i++) rect(context, 54, 70 + i * 20, 148, 1.6, "#59291f");
	oval(context, 128, 112, 55, 55, "#34140f");
	oval(context, 128, 112, 49, 49, "#f6e8cc");
	for (let i = 0; i < 12; i++) hand("#2a1410", i % 3 ? 2 : 4, (i / 12) * TURN, 37, 42);
	// The last minute goes by at once, and the hand trembles
	const minute = struck > 0
		? Math.sin(struck * 40) * 0.05 * Math.exp(-struck * 9)
		: (-TURN / 60) * (1 - slowDown(span(since, 0.38, 0.45)));
	hand("#2a1410", 3.4, minute, 36);
	hand("#2a1410", 5, (TURN * 5) / 12, 24);
	oval(context, 128, 112, 4, 4, "#a8322a");
	if (struck <= 0) return;
	for (let i = 0; i < 6; i++) {
		const x = 60 + i * 26 + (i < 3 ? -1 : 1) * struck * (60 + i * 9);
		const y = 34 - struck * (40 + scatter(i) * 40);
		const wing = Math.sin(seconds * 26 + i) * 6;
		line(context, "#1a0d0a", 2, x - 8, y - wing, x, y, x + 8, y - wing);
	}
};

/** How one of them is at some point of the walk or of the shooting. `x` is what they have moved. */
interface Part {
	now: Pose;
	x: number;
	facing: number;
	isArmed: boolean;
	hasHat: boolean;
}

const arriving = (seconds: number, i: number): Part => {
	const facing = i ? -1 : 1;
	const walked = smooth(span(seconds, 0, 2.4)) * 24;
	const steps = walk(walked / SIZE);
	const now = seconds < 2 ? steps : seconds < 2.8 ? blend(steps, READY, smooth(span(seconds, 2, 2.8))) : READY;
	return {
		now: { ...now, hip: [now.hip[0], now.hip[1] + Math.sin(seconds * 2.4 + i) * 0.3] },
		x: -facing * (24 - walked), facing, isArmed: false, hasHat: true,
	};
};

/** `since` counts from the start of the draw. */
const winning = (since: number, side: number): Part => {
	const now = act(since, [
		[0, TENSE], [0.46, TENSE], [0.6, AIMING, slowDown], [0.66, RECOIL, slowDown], [0.95, AIMING], [2.5, AIMING],
		[3.1, LOWERED], [4.2, LOWERED], [4.7, HAT_TIP], [5.1, HAT_TIP], [5.6, LOWERED],
	]);
	const isArmed = since > 0.5 && since < 3.6;
	if (since <= 5.8) return { now, x: 0, facing: side, isArmed, hasHat: true };
	const walked = Math.max(0, since - 6) * 20;
	return {
		now: blend(LOWERED, walk(walked / SIZE), smooth(span(since, 5.9, 6.3))),
		x: -side * walked, facing: side * (1 - 2 * smooth(span(since, 5.8, 6.1))), isArmed, hasHat: true,
	};
};

const falling = (since: number, side: number): Part => ({
	now: act(since, [
		[0, TENSE], [0.46, TENSE], [0.61, AIMING, slowDown], [0.7, HIT, slowDown], [1.35, SWAYING], [1.7, SWAYING],
		[2.15, KNEELING, speedUp], [2.75, TOPPLING], [3.2, FLAT, speedUp],
	]),
	x: 0, facing: side, isArmed: since > 0.5 && since < 1.4, hasHat: since <= 1.9,
});

const drawFlash = (context: Context, x: number, y: number) => {
	for (let i = 0; i < 8; i++) {
		const angle = (i / 8) * TURN;
		const reach = i % 2 ? 9 : 17;
		shape(
			context, "#fff3b0", x + Math.cos(angle - 0.2) * 5, y + Math.sin(angle - 0.2) * 5,
			x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, x + Math.cos(angle + 0.2) * 5, y + Math.sin(angle + 0.2) * 5
		);
	}
	oval(context, x, y, 6, 6, "#fff");
};

const drawGunSmoke = (context: Context, x: number, side: number, since: number) => {
	const gone = (since - 0.66) / 2.3;
	for (let i = 0; i < 6; i++) {
		faded(context, 0.5 * (1 - gone), () =>
			oval(
				context, x + side * (38 + i * 3 * (1 + gone)) + Math.sin(since * 2 + i) * 3 * gone, FLOOR - 57 - gone * (14 + i * 7),
				4 + gone * 9, 3 + gone * 7, "#f6e6cc"
			)
		);
	}
};

/** What they let go of on the way down. The hat goes last, over the body: it ends in front of the head. */
const drawDroppedGun = (context: Context, x: number, side: number, since: number) => {
	const fallen = since - 1.4;
	if (fallen <= 0) return;
	const y = Math.min(FLOOR - 3, FLOOR - 46 + fallen ** 2 * 150);
	place(context, x + side * (20 + Math.min(fallen, 0.6) * 14), y, 1.3, y < FLOOR - 3 ? fallen * 9 : 0, () => drawGun(context));
};

const drawDroppedHat = (context: Context, x: number, side: number, since: number, drawHat: (context: Context) => void) => {
	const fallen = since - 1.9;
	if (fallen <= 0) return;
	const fall = Math.min(1, fallen / 0.8);
	const roll = slowDown(span(fallen, 0.8, 1.5));
	const y = FLOOR + 3 + lerp(-55, 0, fall ** 2) - Math.sin(roll * Math.PI) * 3;
	place(context, x + side * (lerp(5, 46, fall) + roll * 7), y, SIZE * side, Math.sin(fall * Math.PI) * 0.7 + (1 - fall) * 0.3, () => {
		context.translate(0, 13);
		drawHat(context);
	});
};

const drawDuel = (context: Context, seconds: number, { isCalm, luck, text }: Projection) => {
	const loser = luck < 0.5 ? 0 : 1;
	const since = seconds - DRAW;
	context.save();
	if (!isCalm && since > 0.62 && since < 0.8) context.translate(Math.sin(since * 160) * 2, 0);
	drawStreet(context, seconds, Math.min(1, seconds / OVER_THE_SHOULDER));
	for (let i = 0; i < 3; i++) {
		faded(context, 0.22, () => oval(context, ((i * 130 + seconds * 46) % 380) - 60, 160 + i * 13, 54, 3, "#ffe0ac"));
	}
	if (seconds < OVER_THE_SHOULDER) {
		drawTumbleweed(context, seconds * 56 - 20, 176 - Math.abs(Math.sin(seconds * 3.2)) * 18, 1, seconds * 5);
	}
	for (const i of [0, 1]) {
		const look = GUNMEN[i];
		const side = i ? -1 : 1;
		const isLoser = i === loser;
		const part = since < 0 ? arriving(seconds, i) : isLoser ? falling(since, side) : winning(since, side);
		const x = PLACES[i] + part.x;
		const isDown = isLoser && since > 3;
		faded(context, 0.3, () => oval(context, x + (isDown ? side * 8 : 0), FLOOR + 1, isDown ? 42 : 18, 3, "#4a1f12"));
		if (isLoser) drawDroppedGun(context, x, side, since);
		drawPerson(context, x, FLOOR, SIZE, part.facing, part.now, {
			...look, hat: part.hasHat ? look.hat : null, wind: seconds * 5 + i, holds: part.isArmed ? drawGun : null,
		});
		if (isLoser) drawDroppedHat(context, x, side, since, look.hat);
		if (since > 0.61 && since < 0.7) drawFlash(context, x + side * 40, FLOOR - 57);
		if (since > 0.66 && since < 3) drawGunSmoke(context, x, side, since);
		if (isLoser && since > 2.1) drawDust(context, x - side * 6, span(since, 2.1, 3.1));
		if (isLoser && since > 3.15) drawDust(context, x + side * 22, span(since, 3.15, 4.5), 9);
	}
	if (since > 4) {
		const rolling = since - 4;
		drawTumbleweed(context, -14 + rolling * 62, 180 - Math.abs(Math.sin(rolling * 3.4)) * 12, 0.9, rolling * 5);
	}
	if (seconds > 0.7 && seconds < 3.9) {
		faded(context, Math.min(span(seconds, 0.7, 1.2), 1 - span(seconds, 3.4, 3.9)), () =>
			title(context, text("house.livingRoom.films.duelTitle"), 128, 44, 40, "#fff0c8", "#5a1610")
		);
	}
	context.restore();
	drawClosing(context, PLACES[loser] + (loser ? -10 : 10), span(since, 6.6, 7.5));
};

/** The circle that closes around whoever lost. */
const drawClosing = (context: Context, x: number, closed: number) => {
	if (closed <= 0) return;
	curved(context, "#0c0605", () => {
		context.rect(0, 0, W, H);
		context.arc(x, 172, Math.max(0.01, 230 * (1 - closed) ** 1.6), 0, TURN, true);
	});
};

export const duel: Film = {
	id: "duel",
	label: "house.livingRoom.objects.duelTape",
	length: 18,
	shell: 0xd8a13a,
	sticker: 0xf3e3c8,
	still: 5.4,
	glow: 0xffa860,
	draw: (context, seconds, projection) => {
		if (seconds < OVER_THE_SHOULDER || seconds >= DRAW) drawDuel(context, seconds, projection);
		else if (seconds < EYES) drawOverTheShoulder(context, seconds);
		else if (seconds < CLOCK) drawEyes(context, seconds);
		else drawClock(context, seconds);
		if (seconds < 0.5) rect(context, 0, 0, W, H, `rgba(12,6,5,${1 - seconds * 2})`);
	},
	score: (play) => {
		play.wind(0, 18, 0.05);
		[146.8, 174.6, 220, 293.7, 261.6, 220, 174.6, 164.8].forEach((note, i) => play.pluck(0.3 + i * 0.5, note, 1.6, 0.2));
		for (const [at, note, length] of [[1.1, 587.3, 0.7], [1.9, 698.5, 0.35], [2.3, 659.3, 0.9], [3.3, 440, 0.95]]) {
			play.whistle(at, note, length, 0.1);
		}

		play.pluck(4.4, 73.4, 2.2, 0.4);
		for (let i = 0; i < 9; i++) play.tick(4.5 + i * 0.5, i % 2 ? 1700 : 2100, 0.12);
		play.brass(6.4, 146.8, 1.2, 0.05);
		play.brass(7.6, 155.6, 1.4, 0.07);
		play.pluck(6.4, 110, 1.6, 0.3);
		play.pluck(7.6, 116.5, 1.6, 0.34);
		for (let i = 0; i < 3; i++) play.tremble(6.4 + i * 0.86, 293.7 + i * 17, 0.84, 0.035 + i * 0.012);
		play.bell(9.45, 196, 2.6, 0.3);
		play.flap(9.5, 0.8);

		play.shot(11.01, 0.5);
		play.shot(11.06, 0.42);
		play.tick(11.8, 900, 0.1);
		play.tick(12.3, 2600, 0.06);
		play.thud(12.55, 0.35);
		play.thud(13.6, 0.55);
		for (const [at, note, length] of [[14.3, 220, 1], [15.2, 174.6, 0.8], [15.9, 146.8, 1.9]]) play.harmonica(at, note, length, 0.07);
		play.pluck(15.9, 73.4, 2, 0.35);
		for (let i = 0; i < 4; i++) play.thud(16.5 + i * 0.42, 0.07);
	},
};
