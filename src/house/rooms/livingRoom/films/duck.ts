import { clamp, lerp } from "../../../engine/math";
import type { Context, Film, Projection } from "./film";
import { curved, explosion, faded, H, line, oval, place, rect, scatter, shape, sky, slowDown, smooth, span, stroke, title, W } from "./ink";

/** A rubber duck as big as a building, the army that cannot stop it, and a bath at the end. */

/** When each shot starts, in seconds. */
const FACE = 12;
const SEA = 14;
/** It opens its beak, and everything else comes down. */
const ROAR = [7, 8.5] as const;

const YELLOW = "#f4c531";
const SHADE = "#d99a1c";
const SHINE = "#ffe07a";
const SOOT = "#5a4020";
const DARK = "#1a1210";
const NIGHT = "#1a1230";
const CREAM = "#fff3c0";
const PLUM = "#5a1830";

interface Mood {
	turn?: number;
	head?: number;
	/** How open the beak is. */
	beak?: number;
	wing?: number;
	/** How closed the eye is. */
	shut?: number;
	angry?: number;
	soot?: number;
	isHappy?: boolean;
	squash?: number;
}

/** The floor, or the water, is at 0, 0. The head arrives late everywhere, and that is what makes it rubber. */
const drawDuck = (context: Context, x: number, y: number, size: number, mood: Mood) => {
	const { turn = 0, head = 0, wing = 0, soot = 0, squash = 0 } = mood;
	place(context, x, y, size, turn, () => {
		context.scale(1 + squash * 0.5, 1 - squash);
		shape(context, SHADE, -28, -20, -49, -41, -44, -20, -30, -8);
		oval(context, 0, -19, 38, 21, SHADE);
		oval(context, 1, -22, 36, 19, YELLOW);
		faded(context, 0.7, () => oval(context, 8, -31, 20, 7, SHINE, 0.1));
		place(context, -8, -24, 1, wing, () => {
			oval(context, -4, 4, 19, 11, SHADE, -0.2);
			oval(context, -3, 2, 17, 9, "#eab228", -0.2);
			for (const i of [0, 1]) line(context, SHADE, 1.6, -16 + i * 6, 5 + i * 2, -6 + i * 5, 7 + i);
		});
		faded(context, soot, () => {
			oval(context, -18, -34, 8, 4.4, SOOT, -0.3);
			oval(context, 12, -16, 9, 5, SOOT, 0.3);
			oval(context, 27, -26, 5, 4, SOOT);
		});
		place(context, 18, -34, 1, head, () => drawHead(context, mood));
	});
};

const drawHead = (context: Context, { beak = 0, shut = 0, angry = 0, soot = 0, isHappy = false }: Mood) => {
	oval(context, 3, -18, 20.6, 19.6, SHADE);
	oval(context, 2, -19.4, 19.6, 18.6, YELLOW);
	faded(context, 0.75, () => oval(context, -3, -30, 9, 4.6, SHINE, -0.4));
	line(context, SHADE, 2.4, -2, -37, -6, -44);
	line(context, SHADE, 2.4, 1, -38, 1, -45);
	faded(context, soot, () => oval(context, -8, -14, 6, 5, SOOT));
	if (beak > 0) shape(context, "#7a1f16", 18, -20, 34, -19, 18, -12);
	curved(context, "#c9511f", () => {
		context.moveTo(17, -15);
		context.quadraticCurveTo(30, -14 + beak * 10, 37, -16 + beak * 11);
		context.quadraticCurveTo(26, -8 + beak * 8, 16, -11);
	});
	curved(context, "#f07a30", () => {
		context.moveTo(17, -23);
		context.quadraticCurveTo(28, -24 - beak * 4, 42, -19 - beak * 5);
		context.quadraticCurveTo(30, -15 - beak * 3, 17, -15);
	});
	if (isHappy) return stroke(context, DARK, 2.6, () => context.arc(9, -23, 4.4, Math.PI * 1.1, Math.PI * 1.9));
	oval(context, 9, -25, 4.6, 5.8 * (1 - shut), DARK);
	if (!shut) {
		oval(context, 10.6, -27.4, 1.6, 1.9, "#fff");
		oval(context, 7.6, -22.6, 0.8, 0.9, "#fff");
	}
	if (angry) shape(context, SHADE, 0, -36, 18, -28 + angry, 18, -32, 2, -39);
};

/** Where it is, walking through the city. */
const duckAt = (seconds: number) => lerp(-66, 178, clamp(seconds - 0.6, 0, 10.6) / 10.6);

interface Shot {
	at: number;
	/** Where it hits, from its feet. */
	x: number;
	y: number;
	size: number;
	by: "tank" | "helicopter";
}

const shot = (at: number, x: number, y: number, size: number, by: Shot["by"]): Shot => ({ at, x, y, size, by });

const SHOTS: readonly Shot[] = [
	shot(3.4, 10, -50, 0.75, "tank"), shot(4.1, -14, -30, 0.9, "tank"), shot(4.6, 34, -84, 0.7, "helicopter"),
	shot(5.2, 20, -44, 1.05, "tank"), shot(5.6, -20, -52, 0.8, "helicopter"), shot(6.05, 38, -70, 0.9, "tank"),
	shot(6.4, 4, -34, 1.2, "tank"), shot(6.6, 24, -92, 0.8, "helicopter"), shot(9.2, -18, -44, 0.9, "tank"),
	shot(9.7, 26, -56, 1.1, "tank"), shot(10.1, 8, -30, 0.9, "tank"),
];
/** How long they are in the air. */
const FLIGHT = 0.42;

/** By the order in which they arrive. */
const TANKS = [150, 206, 96] as const;
const COPTERS = [0, 1] as const;
const STREET = 176;

const copterAt = (seconds: number, i: number) => ({
	x: lerp(300, 206 - i * 34, slowDown(span(seconds, 2.4 + i * 0.5, 4.2 + i * 0.5))) + Math.sin(seconds * 1.3 + i * 2) * 7,
	y: 34 + i * 26 + Math.sin(seconds * 2.1 + i) * 5,
});

const drawTank = (context: Context, x: number, kick: number, aim: number) =>
	place(context, x, 196, 1, 0, () => {
		context.translate(kick * 3, 0);
		rect(context, -17, -9, 34, 7, "#46543a");
		shape(context, "#5a6b48", -13, -9, 13, -9, 9, -17, -9, -17);
		place(context, -7, -14, 1, aim, () => rect(context, -22 + kick * 6, -1.6, 22, 3.2, "#38442f"));
		curved(context, "#23281e", () => context.roundRect(-19, -5, 38, 7, 3.5));
		for (let i = 0; i < 5; i++) oval(context, -13 + i * 6.5, -1.4, 2.1, 2.1, "#5d6652");
	});

const drawCopter = (context: Context, x: number, y: number, seconds: number, tilt: number) =>
	place(context, x, y, 1, tilt, () => {
		oval(context, 0, 0, 13, 6.4, NIGHT);
		oval(context, 6, -1, 6, 4.4, "#6a5a90");
		line(context, NIGHT, 3, -8, -1, -28, -4);
		line(context, NIGHT, 1.6, -28, -10, -28, 2);
		line(context, NIGHT, 1.6, -8, 9, 10, 9);
		line(context, NIGHT, 1.4, 0, -6, 0, -10);
		faded(context, 0.5, () => line(context, "#3a2a5a", 1.8, -24, -10, 24, -10));
		const blade = 24 * Math.cos(seconds * 47);
		line(context, NIGHT, 1.8, -blade, -10, blade, -10);
		if (Math.sin(seconds * 9) > 0.2) oval(context, 0, 7, 1.8, 1.8, "#ff4a3a");
	});

const drawBackground = (context: Context, seconds: number) => {
	sky(context, 176, "#140e36", "#4a1f58", "#d8593e", "#f59a4a");
	oval(context, 206, 52, 19, 19, "#ffe6b0");
	for (let i = 0; i < 22; i++) {
		faded(context, 0.5 + 0.5 * Math.sin(seconds * 2 + i), () => oval(context, scatter(i) * W, scatter(i + 30) * 66, 0.9, 0.9, "#fff"));
	}
	for (let i = 0; i < 12; i++) {
		const height = 54 + scatter(i + 3) * 40;
		rect(context, i * 23 - 8, 178 - height, 21, height, "#4b2352");
		if (i % 3 === 0) line(context, "#4b2352", 1.4, i * 23 + 2, 178 - height, i * 23 + 2, 166 - height);
	}
	for (let i = 0; i < 3; i++) {
		const from = 40 + i * 88;
		const to = from + Math.sin(Math.sin(seconds * 0.8 + i * 2.1) * 0.42) * 250;
		faded(context, 0.16, () => shape(context, CREAM, from - 3, 200, from + 3, 200, to + 24, -30, to - 24, -30));
	}
};

/** The buildings in front, with their windows. Two of them do not make it. */
const COLLAPSES: Record<number, number> = { 3: 6.9, 6: 9.95 };

const drawBuildings = (context: Context, seconds: number) => {
	for (let i = 0; i < 10; i++) {
		const height = 40 + scatter(i + 20) * 26;
		const x = i * 27 + 4;
		const from = COLLAPSES[i] ?? Infinity;
		const down = seconds > from ? span(seconds, from, from + 1.1) : 0;
		place(context, x, 178 + down ** 2 * (height + 8), 1, down * 0.22 * (i % 2 ? 1 : -1), () => {
			rect(context, -12, -height, 24, height + 30, "#231338");
			rect(context, -12, -height, 24, 2.4, "#3a2354");
			for (let j = 0; j < 9; j++) {
				const isBroken = seconds > 7.3 && scatter(i * 5 + j) > 0.45;
				const isLit = scatter(i * 9 + j) > 0.42 && !isBroken;
				rect(context, -9 + (j % 3) * 7, -height + 7 + Math.floor(j / 3) * 10, 4, 5.4, isLit ? "#ffc75a" : "#150b24");
			}
		});
		if (down <= 0 || seconds >= from + 2.4) continue;
		const gone = span(seconds, from, from + 2.4);
		for (let j = 0; j < 8; j++) {
			faded(context, 0.85 * (1 - gone), () =>
				oval(
					context, x + (j - 3.5) * 9 * (0.6 + gone), 172 - scatter(j) * 26 * gone, 8 + gone * 13, 6 + gone * 10,
					j % 2 ? "#8a6a78" : "#6d5066"
				)
			);
		}
	}
};

/** They fly until the roar reaches them. */
const drawCopters = (context: Context, seconds: number) => {
	for (const i of COPTERS) {
		const hitAt = 7.35 + i * 0.2;
		const falling = Math.max(0, seconds - hitAt);
		const { x, y } = copterAt(Math.min(seconds, hitAt), i);
		const drop = (time: number) => y + time ** 2 * 46;
		if (drop(falling) < STREET) drawCopter(context, x + falling * 34, drop(falling), seconds, falling ? falling * 5 : -0.12);
		if (!falling) continue;
		for (let j = 0; j < 6; j++) {
			const time = falling - j * 0.09;
			if (time <= 0 || drop(time) >= STREET) continue;
			faded(context, 0.5 - j * 0.07, () => oval(context, x + time * 34, drop(time) - 4, 4 + j * 1.6, 4 + j * 1.6, "#5a4a5c"));
		}
		const fall = Math.sqrt((STREET - y) / 46);
		explosion(context, x + fall * 34, 168, falling - fall, 1.1, i + 70);
	}
};

const drawTanks = (context: Context, seconds: number) => {
	TANKS.forEach((goal, i) => {
		const kick = SHOTS.reduce((sum, { at, by }, j) => {
			const since = seconds - at + FLIGHT;
			return by === "tank" && j % 3 === i && since > 0 ? sum + Math.exp(-since * 9) : sum;
		}, 0);
		const x = lerp(290, goal, slowDown(span(seconds, 1.6 + i * 0.4, 3 + i * 0.4)));
		const running = seconds > 7.3 ? smooth(span(seconds, 10.6, 12)) * 90 : 0;
		drawTank(context, x + running, kick, clamp(0.35 - (x - duckAt(seconds)) * 0.002, 0.2, 1));
		if (kick <= 0.25) return;
		oval(context, x - 28, 174, 8 * kick, 6 * kick, "#fff3b0");
		oval(context, x - 28, 174, 4 * kick, 3 * kick, "#fff");
	});
};

const drawShots = (context: Context, seconds: number) => {
	SHOTS.forEach(({ at, x, y, size, by }, i) => {
		const isRocket = by === "helicopter";
		const goalX = duckAt(at) + x * 1.3;
		const goalY = 172 + y * 1.2;
		const flown = span(seconds, at - FLIGHT, at);
		if (flown > 0 && flown < 1) {
			const from = isRocket ? copterAt(at - FLIGHT, i % 2) : { x: TANKS[i % 3] - 28, y: 174 };
			const spot = (when: number) =>
				[lerp(from.x, goalX, when), lerp(from.y, goalY, when) - Math.sin(when * Math.PI) * (isRocket ? 0 : 22)] as const;
			for (let j = 1; j < 6; j++) {
				const trail = spot(Math.max(0, flown - j * 0.06));
				faded(context, 0.5 - j * 0.08, () => oval(context, ...trail, 1.4 + j * 0.7, 1.4 + j * 0.7, isRocket ? "#d8c8d8" : "#ffb04a"));
			}
			oval(context, ...spot(flown), 2.6, 2.6, "#fff6cf");
		}
		explosion(context, goalX + (duckAt(seconds) - duckAt(at)) * 0.6, goalY, seconds - at, size, i * 7 + 1);
	});
};

const drawCity = (context: Context, seconds: number, { text }: Projection) => {
	const isRoaring = seconds > ROAR[0] && seconds < ROAR[1];
	const steps = Math.sin((seconds - 0.6) * 4.1);
	const stamp = stampAt(seconds);
	const x = duckAt(seconds);
	const flinch = SHOTS.reduce((sum, { at }) => (seconds > at ? sum + Math.exp(-(seconds - at) * 7) : sum), 0);
	const roar = isRoaring ? Math.sin(span(seconds, ...ROAR) * Math.PI) ** 0.4 : 0;
	const gulp = smooth(span(seconds, 6.75, 7)) * (1 - smooth(span(seconds, 7, 7.1)));

	drawBackground(context, seconds);
	drawDuck(context, x, 172 - Math.abs(steps) * 8, 1.34, {
		turn: steps * 0.055 - flinch * 0.05 - roar * 0.05,
		head: -steps * 0.06 - flinch * 0.16 + gulp * 0.35 - roar * 0.18,
		beak: roar,
		wing: roar * 0.5 * Math.sin(seconds * 24) - 0.06 * steps,
		shut: flinch > 0.45 || seconds % 2.9 < 0.1 ? 0.9 : 0,
		angry: seconds > 5.6 && seconds < 11 ? 4 : 0,
		soot: span(seconds, 3.4, 6.4) * 0.6,
		squash: stamp * 0.05 + gulp * 0.08,
	});
	drawBuildings(context, seconds);
	if (isRoaring) {
		for (let i = 0; i < 4; i++) {
			const gone = ((seconds - ROAR[0]) * 1.5 + i / 4) % 1;
			faded(context, 0.9 * (1 - gone), () =>
				stroke(context, CREAM, 4 * (1 - gone) + 1, () => context.arc(x + 70, 100, 12 + gone * 130, -0.75, 0.7))
			);
		}
	}
	drawCopters(context, seconds);
	drawTanks(context, seconds);
	drawShots(context, seconds);
	if (seconds > 2.6 && seconds < 6.6 && seconds % 0.16 < 0.08) {
		for (const i of COPTERS) {
			if (seconds <= 3.6 + i * 0.4) continue;
			const from = copterAt(seconds, i);
			line(context, "#ffe89a", 1.4, from.x - 14, from.y + 6, lerp(from.x, x + 20, 0.5), lerp(from.y, 96, 0.5));
		}
	}
	if (isRoaring) {
		place(context, clamp(x + 20, 78, 170), 38, 1 + Math.sin(seconds * 40) * 0.03, -0.05, () =>
			title(context, text("house.livingRoom.films.quack"), 0, 0, 46, CREAM, PLUM, [2, 3])
		);
	}
	if (seconds < 3) {
		faded(context, Math.min(span(seconds, 0.2, 0.7), 1 - span(seconds, 2.4, 3)), () => {
			title(context, text("house.livingRoom.films.duckTitle"), 128, 44, 24, CREAM, PLUM, [1, 1]);
			title(context, text("house.livingRoom.films.duckTitleEnd"), 128, 70, 24, CREAM, PLUM, [1, 1]);
		});
	}
};

/** From 0 to 1, how hard a foot is landing. */
const stampAt = (seconds: number) =>
	seconds > 0.6 && seconds < 11.2 ? Math.max(0, 1 - Math.abs(Math.sin((seconds - 0.6) * 4.1)) * 7) : 0;

/** Close to its face: a tear, and then an idea. */
const drawFace = (context: Context, seconds: number) => {
	const since = seconds - FACE;
	const size = 3.1 * (1 + smooth(span(since, 0.1, 1.8)) * 0.14);
	const isHappy = since > 1.55;
	const x = 112 - 21 * size;
	const y = 112 + 52 * size;
	sky(context, H, "#3a1a50", "#c8503e", "#ffb45a");
	drawDuck(context, x, y, size, {
		head: -0.1 * smooth(span(since, 0.4, 0.9)) + Math.sin(since * 3) * 0.02,
		soot: 0.6,
		beak: isHappy ? 0.35 : smooth(span(since, 0.6, 1)) * 0.18,
		isHappy,
		shut: since > 0.25 && since < 0.36 ? 0.9 : 0,
	});
	if (!isHappy && since > 0.5) {
		const eyeX = x + 24.5 * size;
		const eyeY = y - 59.5 * size;
		for (let i = 0; i < 3; i++) {
			const wave = eyeY + 5 + i * 4;
			faded(context, span(since, 0.5, 0.9), () =>
				line(
					context, "#7ac0ff", 2, eyeX - 11, wave + 2, eyeX - 4, wave + Math.sin(since * 6 + i) * 1.5, eyeX + 3, wave + 2, eyeX + 10, wave
				)
			);
		}
	}
	if (since <= 0.9) return;
	for (let i = 0; i < 5; i++) {
		const twinkle = Math.abs(Math.sin(since * 4 + i * 1.3)) * 9;
		const [starX, starY] = [30 + i * 50, 24 + (i % 2) * 26];
		shape(context, "#fff8dc", starX, starY - twinkle, starX + twinkle * 0.25, starY, starX, starY + twinkle, starX - twinkle * 0.25, starY);
	}
};

const WAVES = ["#3a6aa8", "#30599a", "#274b88", "#1d3c72"];

const drawWave = (context: Context, seconds: number, row: number) => {
	const splashed = seconds - SEA - 1;
	curved(context, WAVES[row], () => {
		context.moveTo(0, H);
		for (let x = 0; x <= W + 6; x += 6) {
			const swell = Math.sin(x * 0.05 + seconds * 1.9 + row * 1.3) * 4;
			const ripple = splashed > 0
				? Math.exp(-Math.abs(x - 124) / 40) * 16 * Math.exp(-splashed * 2.6) * Math.cos(splashed * 9)
				: 0;
			context.lineTo(x, 140 + row * 15 + swell - ripple);
		}
		context.lineTo(W + 6, H);
	});
};

const drawSea = (context: Context, seconds: number, { text }: Projection) => {
	const since = seconds - SEA;
	sky(context, 150, "#241447", "#a8405a", "#ffb060");
	oval(context, 196, 104, 25, 25, "#ffe6b0");
	for (let i = 0; i < 5; i++) {
		faded(context, 0.8, () => rect(context, 180 - i * 2 + Math.sin(seconds * 3 + i) * 4, 138 + i * 7, 32 + i * 4, 1.8, "#ffd89a"));
	}
	for (let i = 0; i < 6; i++) rect(context, i * 14 - 6, 104 - scatter(i) * 22 + i * 3, 12, 60, "#3a1c46");
	drawWave(context, seconds, 0);
	drawWave(context, seconds, 1);
	if (since < 1) {
		drawDuck(context, lerp(-20, 124, since), 190 - Math.sin(since * Math.PI * 0.86 + 0.44) * 92, 1.15, {
			turn: lerp(-0.35, 0.4, smooth(since)), wing: Math.sin(seconds * 30) * 0.5 - 0.3, beak: 0.7, isHappy: true, soot: 0.5,
		});
	} else drawBath(context, since - 1);
	drawWave(context, seconds, 2);
	drawWave(context, seconds, 3);
	if (since > 2.1) {
		faded(context, span(since, 2.1, 2.5), () => title(context, text("house.livingRoom.films.theEnd"), 56, 54, 42, CREAM, PLUM, [2, 3]));
	}
	if (since > 3.6) rect(context, -4, -4, W + 8, H + 8, `rgba(10,6,20,${span(since, 3.6, 4)})`);
};

/** `since` it fell into the water. */
const drawBath = (context: Context, since: number) => {
	const dip = Math.exp(-since * 2.2) * Math.cos(since * 6);
	drawDuck(context, 124 + Math.sin(since * 0.9) * 5, 164 + dip * 26 + Math.sin(since * 2.6) * 2.4, 1.15, {
		turn: Math.sin(since * 2.1) * 0.07 + dip * 0.12,
		head: -Math.sin(since * 2.1 - 0.5) * 0.08,
		isHappy: since % 1.7 > 0.12,
		beak: since > 1.5 && since < 1.9 ? 0.5 : 0,
		wing: since > 1.5 && since < 2.3 ? Math.sin(since * 26) * 0.4 : 0,
		soot: 0.5 * (1 - span(since, 0, 0.6)),
		squash: -dip * 0.1,
	});
	if (since >= 1.3) return;
	const size = 1 - since / 1.4;
	for (let i = 0; i < 26; i++) {
		const angle = (i / 25 - 0.5) * 2.1;
		const reach = (60 + scatter(i) * 70) * since;
		oval(
			context, 124 + Math.sin(angle) * reach * 1.3, 158 - Math.cos(angle) * reach * 1.9 + since ** 2 * 130,
			4 * size + 1, 5 * size + 1, i % 3 ? "#cfe8ff" : "#fff"
		);
	}
};

export const duck: Film = {
	id: "duck",
	label: "house.livingRoom.objects.duckTape",
	length: 18,
	shell: 0x8f8f8a,
	sticker: 0xe9c23a,
	still: 13.8,
	glow: 0xffa070,
	draw: (context, seconds, projection) => {
		const isRoaring = seconds > ROAR[0] && seconds < ROAR[1];
		const isHit = SHOTS.some(({ at }) => seconds > at && seconds < at + 0.16);
		context.save();
		if (!projection.isCalm) {
			context.translate(
				isHit || isRoaring ? Math.sin(seconds * 90) * 2 : 0, stampAt(seconds) * 2 + (isRoaring ? Math.sin(seconds * 77) * 1.4 : 0)
			);
		}
		if (seconds < FACE) drawCity(context, seconds, projection);
		else if (seconds < SEA) drawFace(context, seconds);
		else drawSea(context, seconds, projection);
		context.restore();
		if (seconds < 0.4) rect(context, 0, 0, W, H, `rgba(10,6,20,${1 - seconds / 0.4})`);
	},
	score: (play) => {
		for (let at = 0.6; at < 11.2; at += Math.PI / 4.1) play.drum(at, 44, 0.5);
		const march = [73.4, 73.4, 77.8, 73.4, 87.3, 73.4, 77.8, 69.3];
		for (let i = 0; i < 28; i++) {
			const at = 0.6 + i * 0.383;
			if ((at > 6.8 && at < 8.6) || at > 11.2) continue;
			play.brass(at, march[i % 8], 0.3, 0.07 + Math.min(i, 10) * 0.004);
			if (i % 8 === 4) play.brass(at, march[i % 8] * 3, 0.6, 0.03);
		}
		play.siren(2.2, 4.4, 0.022);
		for (let at = 3.7; at < 6.6; at += 0.16) if (at % 1.3 < 0.7) play.pop(at, 0.07);
		for (const { at, size, by } of SHOTS) {
			if (by === "tank") play.shot(at - FLIGHT, 0.22);
			else play.whoosh(at - FLIGHT, 0.4, 0.1);
			play.blast(at, 0.38 * size);
		}

		play.roar(7.02, 1.35, 0.42);
		play.crash(7.1, 1.4, 0.2);
		play.whine(7.4, 1.6, 0.06);
		play.blast(9, 0.5);
		play.blast(9.25, 0.45);
		play.crash(9.95, 1.5, 0.24);

		[523.3, 659.3, 784, 987.8, 1046.5, 1318.5, 1568].forEach((note, i) => play.harp(12.45 + i * 0.09, note, 0.09));
		play.pad(12.4, [261.6, 329.6, 392, 493.9], 1.7, 0.03);
		play.quack(13.55, 0.18, 0.16);
		play.whistleUp(14, 0.9, 0.07);
		play.splash(15, 1.4, 0.36);
		play.harp(15.7, 784, 0.08);
		play.pad(15.9, [261.6, 329.6, 392], 0.6, 0.045);
		play.pad(16.4, [349.2, 440, 523.3], 0.6, 0.045);
		play.pad(16.9, [392, 493.9, 587.3], 0.6, 0.045);
		play.pad(17.2, [523.3, 659.3, 784], 0.6, 0.045);
		play.quack(16.52, 0.14, 0.2);
		play.quack(16.72, 0.16, 0.2);
	},
};
