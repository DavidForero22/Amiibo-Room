import { clamp, lerp } from "../../../engine/math";
import type { TextKey } from "../../../engine/text";
import type { Context, Film } from "./film";
import { along, curved, faded, line, oval, place, rect, shape, sky, slowDown, smooth, span, TURN, W, within, write } from "./ink";
import { blend, drawPerson, pose, type Look, type Pose } from "./person";

/** Three people working out in front of the camera, two of them quite well. */

/** Beats per second. */
const PACE = 2;
/** Beats each exercise lasts. The foot lands on the beat. */
const ROUND = 8;
const BEATS = 32;

const bounce = (beat: number) => Math.cos(beat * TURN);
const mixHand = (from: readonly [number, number], to: readonly [number, number], amount: number) =>
	[lerp(from[0], to[0], amount), lerp(from[1], to[1], amount)] as const;

const STANDING = pose([0, -24], 0, 0, [0.3, 0.92], [0.3, 0.92], [-5, -2], [5, -2]);
const CLAPPING = [-0.8, 0.46] as const;

const stepAndClap = (beat: number): Pose => {
	const round = Math.floor(beat / 2);
	const side = round % 2 ? -1 : 1;
	const since = beat - round * 2;
	const crossed = smooth(span(since, 0.05, 1.1));
	const lead = [lerp(-4, 14, smooth(span(since, 0, 0.75))) * side, -2 - Math.sin(span(since, 0, 0.75) * Math.PI) * 4] as const;
	const trail = [lerp(-14, 4, smooth(span(since, 0.85, 1.6))) * side, -2 - Math.sin(span(since, 0.85, 1.6) * Math.PI) * 3.4] as const;
	const clap = smooth(span(since, 0.95, 1.45)) * (1 - smooth(span(since, 1.6, 2)));
	const open = smooth(span(since, 0, 0.7)) * (1 - smooth(span(since, 0.9, 1.4)));
	const arm = mixHand(mixHand([0.5, 0.72], [1.5, 0.95], open), CLAPPING, clap);
	const lean = Math.sin(crossed * Math.PI) * side;
	return pose(
		[lerp(-9, 9, crossed) * side, -22.6 + bounce(beat) * 1.1 - open * 0.4], lean * 0.09, lean * -0.08, arm, arm,
		side > 0 ? trail : lead, side > 0 ? lead : trail
	);
};

const kneeToElbow = (beat: number): Pose => {
	const round = Math.floor(beat);
	const side = round % 2 ? 1 : -1;
	const up = Math.sin(span(beat - round, 0.08, 0.92) * Math.PI) ** 1.3;
	const raised = [side * lerp(5, 5.6, up), -2 - up * 15, up * 0.5 * side] as const;
	const planted = [-side * lerp(5, 2.4, up), -2] as const;
	const crossing = [lerp(1.9, 0.15, up), 0.62] as const;
	const free = [lerp(1.9, 2.3, up), 0.66] as const;
	const isLeft = side < 0;
	return pose(
		[-side * 1.8 * up, -23.4 - up * 0.9 + (1 - up) * 0.7], side * 0.24 * up, side * 0.06 * up,
		isLeft ? free : crossing, isLeft ? crossing : free, isLeft ? raised : planted, isLeft ? planted : raised
	);
};

const sideStretch = (beat: number): Pose => {
	const round = Math.floor(beat / 4);
	const side = round % 2 ? 1 : -1;
	const since = beat - round * 4;
	const reach = smooth(span(since, 0.1, 1.5)) * (1 - smooth(span(since, 3, 4)));
	const lean = side * 0.5 * reach * (1 + 0.1 * Math.sin(span(since, 1.5, 3) * Math.PI * 3));
	const high = [lerp(0.55, 3.02, reach), lerp(0.6, 0.97, Math.sin((reach * Math.PI) / 2))] as const;
	const low = [0.62, 0.6] as const;
	return pose(
		[-side * 3.4 * reach, -20.6], lean, side * 0.12 * reach, side > 0 ? high : low, side > 0 ? low : high, [-12, -2], [12, -2]
	);
};

const starJump = (beat: number): Pose => {
	const swing = 0.5 - 0.5 * Math.cos(beat * Math.PI);
	const open = lerp(swing, smooth(swing), 0.6);
	const hop = Math.abs(Math.sin(beat * Math.PI)) ** 0.8 * 5.5;
	const give = Math.exp(-(beat % 1) * 5) * 2.4 + Math.exp(-(1 - (beat % 1)) * 6) * 1.4;
	const apart = lerp(4, 13.5, open);
	const arm = [lerp(0.22, 2.9, open), lerp(0.9, 0.97, open)] as const;
	return pose(
		[0, -23.4 - hop + give + open * 2.2], 0, 0, arm, arm, [-apart, -2 - hop, -hop * 0.05], [apart, -2 - hop, hop * 0.05]
	);
};

const EXERCISES: readonly { name: TextKey; at: (beat: number) => Pose }[] = [
	{ name: "house.livingRoom.films.stepAndClap", at: stepAndClap },
	{ name: "house.livingRoom.films.kneeToElbow", at: kneeToElbow },
	{ name: "house.livingRoom.films.sideStretch", at: sideStretch },
	{ name: "house.livingRoom.films.starJump", at: starJump },
];

/** `lag` is how late they are, in seconds. */
const exercising = (seconds: number, lag = 0): Pose => {
	const beat = ((seconds - lag + 16) * PACE) % BEATS;
	const i = Math.floor(beat / ROUND);
	const since = beat - i * ROUND;
	const now = EXERCISES[i].at(since);
	return since > 7.35 ? blend(now, EXERCISES[(i + 1) % EXERCISES.length].at(0), smooth(span(since, 7.35, 8))) : now;
};

const mirrored = ({ hip, lean, nod, farHand, nearHand, farFoot, nearFoot }: Pose): Pose => ({
	hip: [-hip[0], hip[1]], lean: -lean, nod: -nod, farHand: nearHand, nearHand: farHand,
	farFoot: [-nearFoot[0], nearFoot[1], -nearFoot[2]], nearFoot: [-farFoot[0], farFoot[1], -farFoot[2]],
});

/** The one on the right: late, going the other way, off balance, and jumping once the others are back on the floor. */
const strugglingAlong = (seconds: number): Pose => {
	const beat = ((seconds + 16) * PACE) % BEATS;
	const between = (inFrom: number, inTo: number, outFrom: number, outTo: number) =>
		smooth(span(beat, inFrom, inTo)) * (1 - smooth(span(beat, outFrom, outTo)));
	const lag = along(beat, [[0, 0.36], [7, 0.3], [14, 0.42], [16, 0.3], [23, 0.34], [26, 0.5], [30, 0.5], [32, 0.36]]);
	let now = exercising(seconds, lag);
	const otherWay = Math.max(between(1.6, 2.2, 6.4, 7.2), between(16.4, 17, 18.6, 19.6));
	if (otherWay > 0) now = blend(now, mirrored(now), otherWay);
	const trip = between(11.4, 11.9, 13.6, 14.6);
	if (trip > 0) {
		const flail = beat * TURN * 0.9;
		const wobble = Math.sin(flail * 0.5);
		const tripping = pose(
			[3 + wobble * 2, -21.6], 0.3 + wobble * 0.16, -0.25, [2 + Math.sin(flail) * 0.7, 0.9], [1.7 - Math.sin(flail) * 0.7, 0.92],
			[-5, -2], [11, -6 - wobble * 3, 0.3]
		);
		now = blend(now, tripping, trip);
	}
	now = blend(now, STANDING, 0.14);
	return { ...now, hip: [now.hip[0] * 0.7, now.hip[1]], lean: now.lean + Math.sin((beat * TURN) / 4) * 0.045, nod: now.nod - 0.12 };
};

interface Member {
	x: number;
	y: number;
	size: number;
	lag: number;
	isStruggling?: boolean;
	skin: string;
	hair: string;
	headband: string;
	look: Pick<Look, "top" | "legs" | "legWarmers" | "mood" | "gaze">;
}

const TEAM: readonly Member[] = [
	{
		x: 58, y: 166, size: 1.5, lag: 0.055, skin: "#c98a5c", hair: "#2a1410", headband: "#f2c230",
		look: { top: "#5a4ab0", legs: "#f2c230", legWarmers: "#e8457c" },
	},
	{
		x: 211, y: 165, size: 1.5, lag: 0, isStruggling: true, skin: "#f0c9a0", hair: "#a8502a", headband: "#fff",
		look: { top: "#e8703a", legs: "#3a6fb8", legWarmers: "#f3e3c8", mood: "worried", gaze: -0.9 },
	},
	{
		x: 128, y: 190, size: 1.95, lag: 0, skin: "#e8b48a", hair: "#6b2f1c", headband: "#3ad0c0",
		look: { top: "#e8457c", legs: "#2f9a92", legWarmers: "#f2c230" },
	},
];

const drawSet = (context: Context, beat: number) => {
	sky(context, 142, "#ffc9b8", "#ffe6d2");
	shape(context, "#3aa79c", 0, 0, 84, 0, 26, 142, 0, 142);
	shape(context, "#54bdb0", 0, 0, 40, 0, 0, 96);
	shape(context, "#e8457c", 178, 0, 256, 0, 256, 142, 222, 142);
	shape(context, "#f56b98", 224, 0, 256, 0, 256, 90);
	oval(context, 128, 66, 38, 38, "#f2c230");
	for (let i = 0; i < 5; i++) rect(context, 88, 72 + i * 7, 80, 1.6 + i * 0.6, "#ffdccb");
	const zigzags = [[58, 60, "#5a4ab0"], [206, 60, "#f2c230"], [30, 96, "#f2c230"], [228, 100, "#5a4ab0"]] as const;
	for (const [x, y, color] of zigzags) {
		line(context, color, 3.4, ...Array.from({ length: 6 }, (_, i) => [x - 12 + i * 5, y + (i % 2) * 7]).flat());
	}
	rect(context, 0, 140, W, 60, "#b697dc");
	shape(context, "#c9aeea", 60, 140, 196, 140, 250, 200, 6, 200);
	for (let i = -3; i <= 3; i++) line(context, "#a685d0", 1.2, 128 + i * 26, 140, 128 + i * 54, 200);
	rect(context, 0, 139, W, 2.4, "#8f6cc0");
	faded(context, 0.1 + 0.08 * Math.max(0, bounce(beat)), () => {
		shape(context, "#fff", 70, 0, 100, 0, 170, 200, 60, 200);
		shape(context, "#fff", 156, 0, 186, 0, 196, 200, 86, 200);
	});
};

const drawMember = (context: Context, seconds: number, i: number) => {
	const { x, y, size, lag, isStruggling, skin, hair, headband, look } = TEAM[i];
	const at = (time: number) => (isStruggling ? strugglingAlong(time) : exercising(time, lag));
	const now = at(seconds);
	const before = at(seconds - 0.13);
	// The ponytail arrives after the head
	const sway = clamp((before.hip[0] - now.hip[0]) * 0.13 - now.lean * 0.8, -0.9, 0.9);
	const drop = clamp((before.hip[1] - now.hip[1]) * 1.6, -5, 5);
	const lift = clamp(-(Math.max(now.farFoot[1], now.nearFoot[1]) + 2) / 6, 0, 1);
	const spread = 1 + Math.abs(now.nearFoot[0] - now.farFoot[0]) / 70;
	faded(context, 0.4 - lift * 0.15, () =>
		oval(context, x + now.hip[0] * size, y + 1, 17 * size * (1 - lift * 0.2) * spread, 3 * size, "#6b4aa0")
	);
	drawPerson(context, x, y, size, 1, now, {
		...look, isFrontal: true, skin, sleeve: skin, shoe: "#fff", isBlinking: (seconds + i * 0.7) % 2.6 < 0.1,
		dress: () => {
			shape(context, headband, -5, 1, 5, 1, 4.6, -2, -4.6, -2);
			shape(context, skin, -3, -17.6, 3, -17.6, 0, -13);
		},
		hair: () => {
			oval(context, 0, -11.5, 8.4, 8.4, hair);
			const side = i ? 1 : -1;
			place(context, side * 6, -15, 1, sway - side * 0.5, () => oval(context, 0, 5 + drop * 0.4, 3.6, 8 + drop * 0.5, hair));
		},
		fringe: () => {
			curved(context, hair, () => {
				context.arc(0, -10.4, 7.4, Math.PI * 1.04, -0.12);
				context.quadraticCurveTo(0, -15, -7.3, -11);
			});
			rect(context, -7.4, -15, 14.8, 2.7, headband);
		},
	});
	if (!isStruggling) return;
	for (let drops = 0; drops < 4; drops++) {
		const gone = (seconds * 1.25 + drops / 4) % 1;
		const side = drops % 2 ? 1 : -1;
		faded(context, 1 - gone, () =>
			oval(
				context, x + (now.hip[0] + now.lean * 26) * size + side * (13 + gone * 11),
				y + (now.hip[1] - 32) * size - Math.sin(gone * 2.4) * 8 + gone * 5, 1.5, 2.4, "#7fd0ff", side * -0.5
			)
		);
	}
};

const drawSign = (context: Context, name: string, since: number) =>
	within(context, 8, 10, 200, 24, () => {
		context.translate(-200 * (1 - slowDown(span(since, 0, 0.7))), 0);
		shape(context, "#4a1a6c", 8, 10, 180, 10, 170, 34, 8, 34);
		shape(context, "#f2c230", 180, 10, 186, 10, 176, 34, 170, 34);
		write(context, name, 16, 28, 16, "#fff", "left");
	});

const drawCount = (context: Context, since: number) => {
	const pop = Math.exp(-(since % 1) * 5);
	oval(context, 230, 27, 16 + pop * 3, 16 + pop * 3, "#4a1a6c");
	write(context, String(Math.floor(since) + 1), 230, 35 + pop, 22 + pop * 6, "#fff");
};

export const workout: Film = {
	id: "workout",
	label: "house.livingRoom.objects.workoutTape",
	length: BEATS / PACE,
	shell: 0xe9e4d8,
	sticker: 0x3aa79c,
	still: 15.3,
	glow: 0xffb4c8,
	echo: 0.06,
	draw: (context, seconds, { text }) => {
		const beat = seconds * PACE;
		drawSet(context, beat);
		for (const i of TEAM.keys()) drawMember(context, seconds, i);
		drawSign(context, text(EXERCISES[Math.floor(beat / ROUND) % EXERCISES.length].name), beat % ROUND);
		drawCount(context, beat % ROUND);
	},
	score: (play) => {
		const roots = [110, 87.3, 130.8, 98];
		const chords = [[440, 523.3, 659.3], [349.2, 440, 523.3], [392, 523.3, 659.3], [392, 493.9, 587.3]];
		const tune = [659.3, 0, 784, 659.3, 0, 587.3, 523.3, 0, 587.3, 0, 659.3, 0, 523.3, 440, 0, 0];
		for (let beat = 0; beat < BEATS; beat++) {
			const at = beat / PACE;
			const bar = Math.floor(beat / 4) % 4;
			play.drum(at, 58, 0.42);
			if (beat % 2) play.clap(at, 0.24);
			play.hat(at, 0.035);
			play.hat(at + 0.25, 0.07);
			play.bass(at, roots[bar], 0.2, 0.16);
			play.bass(at + 0.25, roots[bar] * 2, 0.17, 0.13);
			if (beat % 4 === 0) play.stab(at, chords[bar], 0.32, 0.045);
			play.stab(at + 0.25, chords[bar], 0.11, 0.028);
			if (beat % ROUND === ROUND - 1) play.hey(at, 0.13);
		}
		for (let i = 0; i < 32; i++) {
			const note = tune[i % 16];
			if (!note) continue;
			play.lead(4 + i * 0.25, note, 0.2, 0.055);
			if (i % 3) play.lead(12 + (i % 16) * 0.25, note * (i % 2 ? 1 : 2), 0.16, 0.03);
		}
		for (const at of [3.85, 7.85, 11.85, 15.7]) play.referee(at, 0.16, 0.07);
	},
};
