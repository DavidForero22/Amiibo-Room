import { lerp } from "../../../engine/math";
import type { Context, Film } from "./film";
import { along, curved, faded, H, line, oval, place, rect, scatter, shape, sky, slowDown, smooth, span, stroke, TURN, W } from "./ink";
import { act, blend, drawPerson, pose, walk, type Look, type Pose } from "./person";

/** Two swordsmen in silhouette, a single cut, and a bow. */

const INK = "#17100f";
const RED = "#d43a2a";
const PAPER = "243,223,180";
const SIZE = 1.18;

/** When things happen, in seconds. */
const LEAP = 5.4;
const LANDING = 7;
/** The hat of the one who has lost comes apart in two. */
const SPLIT = 8.5;
const TURN_ROUND = 11;
const LEAVE = 16.2;

/** Where each one waits. The first one jumps over the other. */
const ENDS = [36, 220] as const;
const JUMPS = [86, 24] as const;

const STANDING = pose([0, -26.4], 0.02, 0, [0.04, 0.95], [0.04, 0.95], [-2.4, -2], [1.6, -2]);
const HAND_ON_HILT = pose([-1, -22.4], 0.14, 0.05, [0.35, 0.62], [0.72, 0.6], [-7, -2], [9, -2]);
const CROUCHED = pose([-3, -16.5], 0.42, -0.2, [0.25, 0.62], [0.6, 0.56], [-15, -2, 0.3], [12, -2]);
const TAKE_OFF = pose([2, -21], 0.6, -0.35, [-0.5, 0.8], [0.4, 0.6], [-16, -3, 0.7], [9, -8]);
const RISING = pose([0, -25], 0.1, -0.1, [2.6, 0.7], [2.9, 0.86], [-14, -10, 0.9], [6, -14, -0.2]);
const CUTTING = pose([1, -24], 0.55, -0.35, [1.2, 0.8], [1.2, 0.98], [-17, -14, 1], [9, -9, -0.2]);
const DROPPING = pose([0, -23], 0.3, -0.2, [0.7, 0.8], [0.9, 0.98], [-11, -6, 0.6], [9, -4]);
const LANDED = pose([-2, -12.5], 0.5, -0.3, [-0.9, 0.9], [1.05, 0.99], [-19, -2, 0.5], [13, -2]);
const LUNGE = pose([-2, -14], 0.4, -0.22, [-0.9, 0.9], [1, 0.99], [-19, -2, 0.4], [13, -2]);
const SHEATHING = pose([0, -25.6], 0.08, 0.2, [0.4, 0.56], [0.7, 0.52], [-5, -2], [5, -2]);
const HAND_TO_HEAD = pose([0, -26.3], -0.02, -0.1, [0.04, 0.95], [2.75, 0.74], [-4, -2], [3, -2]);
const HEELS_TOGETHER = pose([0, -26.7], 0, 0, [0.03, 0.95], [0.03, 0.95], [-1.6, -2], [1.2, -2]);
/** As it is done standing: a straight back from the hips, with the hands sliding towards the knees. */
const BOW = pose([-4, -26], 0.8, 0.06, [0.62, 0.9], [0.62, 0.9], [-1.6, -2], [1.2, -2]);

/** The bridge is an arch. */
const floorAt = (x: number) => 170 + ((x - 128) / 138) ** 2 * 18;
const isSlow = (seconds: number) => seconds > LEAP && seconds < LANDING;

const drawHat = (context: Context) => shape(context, INK, -16, -11.5, 16, -11.5, 1.5, -23, -1.5, -23);

const drawTopknot = (context: Context) => {
	oval(context, -4, -17.5, 3, 3.4, INK);
	line(context, INK, 2, -4, -17, -9, -13);
};

const drawLandscape = (context: Context, seconds: number) => {
	sky(context, H, "#f3dfb4", "#f2b873", "#e8814e");
	oval(context, 128, 86, 63, 63, RED);
	place(context, -seconds * 0.6, 0, 1, 0, () => {
		shape(
			context, "#e09a68", -30, 158, 14, 112, 52, 86, 70, 98, 104, 136, 148, 104, 176, 118, 214, 138, 262, 100, 310, 158
		);
		shape(context, "#fbe9cc", 38, 96, 52, 86, 66, 96, 58, 100, 52, 95, 46, 101);
	});
	for (let i = 0; i < 5; i++) {
		faded(context, 0.45, () => oval(context, ((i * 84 + seconds * (5 + i)) % 380) - 60, 124 + i * 8, 62, 4, "#fff0d4"));
	}
	shape(context, "#c96a42", 0, 200, 0, 160, 60, 150, 128, 158, 200, 148, 256, 162, 256, 200);
	for (let i = 0; i < 6; i++) {
		faded(context, 0.4, () => rect(context, 34 + i * 34 + Math.sin(seconds * 1.6 + i) * 5, 178 + (i % 3) * 7, 26, 1.4, "#ffd9a8"));
	}
};

/** One of the beams of the bridge, that much under the feet. */
const drawBeam = (context: Context, below: number, width: number) =>
	stroke(context, INK, width, () => {
		context.moveTo(-10, floorAt(-10) + below);
		context.quadraticCurveTo(128, 152 + below, 266, floorAt(266) + below);
	});

const drawRailing = (context: Context) => {
	drawBeam(context, -12, 2.6);
	for (let x = 0; x <= W; x += 32) line(context, INK, 2.6, x, floorAt(x) + 4, x, floorAt(x) - 15);
};

/** How one of them is at each moment. */
interface Part {
	now: Pose;
	x: number;
	up?: number;
	facing: number;
	/** The angle of the sword in the hand, when it is out. */
	sword?: number;
}

/** Halfway through a turn they would be seen as a line. */
const notFlat = (facing: number) => (Math.abs(facing) < 0.12 ? 0.12 * Math.sign(facing || 1) : facing);

const before = (seconds: number, i: number, side: number): Part => {
	if (seconds < 3) {
		const walked = 92 * (1 - (1 - seconds / 3) ** 1.5);
		return {
			now: blend(walk(walked / SIZE, 16, 0.04), STANDING, smooth(span(seconds, 2.5, 3))),
			x: ENDS[i] - side * (92 - walked), facing: side,
		};
	}
	return {
		now: act(seconds, [
			[3, STANDING], [3.5, HAND_ON_HILT], [3.9, HAND_ON_HILT], [4.6, CROUCHED], [5, CROUCHED], [LEAP, TAKE_OFF],
		]),
		x: ENDS[i] + side * 14 * span(seconds, 5, LEAP) ** 1.6, facing: side,
	};
};

const leaping = (seconds: number, i: number, side: number): Part => {
	const crossed = span(seconds, LEAP, LANDING);
	return {
		now: act(seconds, [
			[LEAP, TAKE_OFF], [5.8, RISING], [6.1, RISING], [6.32, CUTTING, slowDown], [6.7, DROPPING], [LANDING, DROPPING],
		]),
		x: lerp(ENDS[i] + side * 14, ENDS[1 - i] - side * 6, crossed),
		up: Math.sin(crossed * Math.PI) * JUMPS[i],
		facing: side,
		sword: along(seconds, [[LEAP, 0.3], [5.8, -0.5], [6.1, -0.7], [6.32, 0.35], [LANDING, 0.1]]),
	};
};

const after = (seconds: number, i: number, side: number): Part => {
	const x = ENDS[1 - i] - side * 6 + side * 8 * slowDown(span(seconds, LANDING, 7.7));
	const hasLost = i === 1;
	if (seconds > LEAVE) {
		const walked = (seconds - LEAVE) * 15;
		const turned = span(seconds, LEAVE, LEAVE + 0.4);
		const facing = -side * Math.cos(turned * Math.PI);
		return {
			now: blend(HEELS_TOGETHER, walk(walked / SIZE, 15, 0.03), smooth(turned)),
			x: x + side * walked, facing: Math.abs(facing) < 0.12 ? 0.12 : facing,
		};
	}
	const turned = span(seconds, TURN_ROUND, 11.45);
	const facing = notFlat(side * Math.cos(turned * Math.PI));
	const sword = seconds < 10.1 ? lerp(0.05, 1.9, smooth(span(seconds, 9.8, 10.1))) : undefined;
	if (seconds > 12.7) {
		return { now: act(seconds, [[12.7, HEELS_TOGETHER], [13.8, BOW], [14.7, BOW], [15.9, HEELS_TOGETHER]]), x, facing };
	}
	if (seconds > 11.45) {
		const takingHatOff = act(seconds, [[11.45, HEELS_TOGETHER], [11.85, HAND_TO_HEAD], [12, HAND_TO_HEAD], [12.6, HEELS_TOGETHER]]);
		return { now: hasLost ? HEELS_TOGETHER : takingHatOff, x, facing };
	}
	const now = hasLost && seconds > 8.9
		? act(seconds, [[8.9, LUNGE], [9.5, HAND_TO_HEAD], [10, HAND_TO_HEAD], [10.5, SHEATHING], [10.9, STANDING]])
		: act(seconds, [[LANDING, DROPPING], [7.14, LANDED, slowDown], [7.8, LUNGE], [9.6, LUNGE], [10.3, SHEATHING], [10.8, STANDING]]);
	const isTurning = turned > 0 && turned < 1;
	return {
		now: isTurning ? { ...now, nearFoot: [3, -2 - Math.sin(turned * Math.PI) * 3, 0] } : now, x, facing, sword,
	};
};

const drawSword = (context: Context, angle: number, color: string) =>
	place(context, 0, 0, 1, angle, () => {
		line(context, INK, 2.2, -5, 0, 3, 0);
		line(context, INK, 1.8, 3, -2.2, 3, 2.2);
		stroke(context, color, 1.6, () => {
			context.moveTo(3, 0);
			context.quadraticCurveTo(16, 0.6, 28, -3);
		});
	});

const drawSplitHat = (context: Context, x: number, since: number) => {
	const floor = floorAt(x) - 2;
	const y = Math.min(floor, floorAt(x) - 34 * SIZE + since ** 2 * 95);
	for (const side of [-1, 1]) {
		place(context, x - 5 + side * (3 + Math.min(since, 0.72) * 30), y, SIZE, side * (y >= floor ? 0.12 : 0.1 + since * 1.1), () =>
			shape(context, INK, 0, 0, side * 15, 0, 0, -11)
		);
	}
};

const drawSwordsman = (context: Context, seconds: number, i: number, isCalm: boolean) => {
	const side = i ? -1 : 1;
	const hasLost = i === 1;
	const part = seconds < LEAP ? before(seconds, i, side) : seconds < LANDING ? leaping(seconds, i, side) : after(seconds, i, side);
	const { now, x, up = 0, facing, sword } = part;
	const y = floorAt(x) - up - 1;
	const hasHat = seconds < (hasLost ? SPLIT : 11.95);
	const silhouette: Look = {
		top: INK, legs: INK, skin: INK, shoe: INK, hasRobe: true, hasNoFace: true, hat: hasHat ? drawHat : null,
	};
	if (isSlow(seconds) && !isCalm) {
		for (const behind of [3, 2, 1]) {
			faded(context, 0.1, () => drawPerson(context, x - side * behind * 7, y + behind * 1.5, SIZE, facing, now, silhouette));
		}
	}
	drawPerson(context, x, y, SIZE, facing, now, {
		...silhouette,
		dress: () => {
			line(context, INK, 2.4, 5, -1, -17, 5);
			if (hasLost || hasHat) return;
			// The other one carries it on the back
			place(context, -4, -11, 0.8, -Math.PI / 2 - 0.12, () => {
				context.translate(0, 11.5);
				drawHat(context);
			});
		},
		hair: hasHat ? undefined : drawTopknot,
		holds: sword === undefined ? null : () => drawSword(context, sword, isSlow(seconds) ? "#fff4dc" : "#3a2a26"),
	});
	if (hasLost && seconds >= SPLIT) drawSplitHat(context, x, seconds - SPLIT);
	if (seconds <= LANDING || seconds >= 7.9) return;
	const since = seconds - LANDING;
	for (let puff = 0; puff < 5; puff++) {
		faded(context, 0.5 * (1 - since / 0.9), () =>
			oval(context, x - side * puff * 7, floorAt(x) - 3 - puff, 5 + since * 9, 3 + since * 5, "#fff0d4")
		);
	}
};

/** The hilt, very close: the sword comes out by an inch. */
const drawHilt = (context: Context, since: number) => {
	const out = slowDown(span(since, 0.35, 0.55)) * 15;
	const steel = "#fff4dc";
	rect(context, 0, 0, W, H, RED);
	shape(context, "#e8604a", 0, 0, 256, 0, 0, 200);
	place(context, 128, 100, 1, -0.22, () => {
		line(context, INK, 22, -190, 0, 4, 0);
		if (out > 1) rect(context, 12, -7, out, 14, steel);
		rect(context, 12 + out, -21, 7, 42, "#3a2a26");
		rect(context, 19 + out, -9, 150, 18, INK);
		for (let i = 0; i < 9; i++) {
			const x = 30 + out + i * 14;
			shape(context, "#d9b98a", x, 0, x + 6, -7, x + 12, 0, x + 6, 7);
		}
		oval(context, 70 + out, 13, 34, 13, "#e8b98a");
		for (let i = 0; i < 4; i++) oval(context, 48 + out + i * 14, -3, 7, 12, "#e8b98a");
		oval(context, -6, -9, 16, 9, "#e8b98a", 0.4);
		if (since <= 0.42 || since >= 0.7) return;
		const glint = 1 - Math.abs(since - 0.56) / 0.14;
		shape(
			context, "#fff", 12, -5 - 34 * glint, 17, -4, 17 + 34 * glint, 0, 17, 4, 12, 5 + 34 * glint, 9, 4, 9 - 30 * glint, 0, 9, -4
		);
	});
	rect(context, 0, 0, W, 22, INK);
	rect(context, 0, 178, W, 22, INK);
};

const drawCut = (context: Context, seconds: number, isCalm: boolean) => {
	const gone = span(seconds, 6.2, 6.5);
	faded(context, 1 - gone, () =>
		shape(
			context, "#fff8e8", lerp(10, 60, gone), 128, 128, 88 - 5 * (1 - gone), lerp(246, 220, gone), 62, 128, 90 + 5 * (1 - gone)
		)
	);
	if (seconds < 6.26 && !isCalm) rect(context, 0, 0, W, H, "rgba(255,248,232,.5)");
};

const drawPine = (context: Context, seconds: number) => {
	context.lineCap = "round";
	stroke(context, INK, 7, () => {
		context.moveTo(-4, 30);
		context.quadraticCurveTo(26, 34, 40, 20);
	});
	for (const [x, y, width] of [[10, 34, 26], [38, 20, 28], [26, 8, 24], [2, 14, 22]]) {
		oval(context, x + Math.sin(seconds * 0.9 + x) * 1.4, y, width, 5.5, INK);
	}
};

const drawLeaves = (context: Context, seconds: number) => {
	// They almost stop with the jump
	const time = seconds < LEAP ? seconds : isSlow(seconds) ? LEAP + (seconds - LEAP) * 0.35 : seconds - 1.04;
	for (let i = 0; i < 12; i++) {
		const x = 280 - ((time * (22 + scatter(i) * 14) + i * 53) % 310);
		const y = ((time * (9 + scatter(i + 5) * 8) + i * 37) % 215) - 8;
		place(context, x + Math.sin(time * 1.7 + i) * 6, y, 1, time * 1.4 + i, () =>
			curved(context, i % 3 ? "#a82a1f" : "#f6d9b0", () => context.ellipse(0, 0, 3.4, 1.7 + Math.sin(time * 3 + i), 0, 0, TURN))
		);
	}
};

export const bridge: Film = {
	id: "bridge",
	label: "house.livingRoom.objects.bridgeTape",
	length: 18,
	shell: 0x1f1d1c,
	sticker: 0xd43a2a,
	still: 6.05,
	glow: 0xff9a5a,
	draw: (context, seconds, { isCalm }) => {
		drawLandscape(context, seconds);
		drawBeam(context, 6, 9);
		for (const x of [44, 212]) line(context, INK, 6, x, floorAt(x), x, 204);
		drawSwordsman(context, seconds, 1, isCalm);
		drawSwordsman(context, seconds, 0, isCalm);
		drawRailing(context);
		if (seconds > 4 && seconds < 4.9) drawHilt(context, seconds - 4);
		if (seconds > 6.2 && seconds < 6.5) drawCut(context, seconds, isCalm);
		drawPine(context, seconds);
		drawLeaves(context, seconds);
		const paper = seconds < 0.7 ? 1 - seconds / 0.7 : span(seconds, 17.3, 17.95);
		if (paper > 0) rect(context, 0, 0, W, H, `rgba(${PAPER},${paper})`);
	},
	score: (play) => {
		play.wind(0, 18, 0.035);
		for (let at = 0.2; at < 17.6; at += 0.62) {
			// The crickets hold their breath with the fight, and when the hat falls
			const isQuiet = (at >= 4 && at <= 7.5) || (at > 8.2 && at < 8.7);
			if (!isQuiet) play.cricket(at, at < 4 ? 0.06 : 0.045);
		}
		for (const [at, note, length] of [[0.5, 293.7, 1.3], [1.9, 349.2, 0.5], [2.4, 392, 1.1]]) play.flute(at, note, length, 0.12);
		for (let i = 0; i < 6; i++) play.tick(0.4 + i * 0.45, 420, 0.08);
		play.drum(3.5, 78, 0.35);
		play.drum(3.9, 78, 0.25);
		play.steel(4.42, 0.1);
		for (let i = 0; i < 4; i++) play.drum(4.95 + i * 0.12, 92, 0.2 + i * 0.05);

		play.whoosh(5.4, 0.8, 0.12);
		play.whoosh(6.15, 0.35, 0.3);
		play.steel(6.2, 0.2);
		play.drum(7.02, 62, 0.5);
		play.tick(8.5, 1500, 0.16);
		play.tick(8.56, 1100, 0.1);
		play.tick(9.2, 700, 0.1);
		play.steel(10.02, 0.05);
		play.tick(10.16, 520, 0.2);

		const melody = [
			[11.4, 293.7], [11.9, 392], [12.7, 440], [13.5, 349.2], [13.9, 293.7], [14.8, 220], [15.4, 293.7], [15.9, 392],
		];
		for (const [at, note] of melody) play.koto(at, note, 0.18);
		play.flute(13.7, 293.7, 1.6, 0.09);
		play.drum(13.8, 62, 0.22);
		play.flute(16.1, 440, 1.3, 0.06);
	},
};
