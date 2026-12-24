import { clamp, lerp, type Easing } from "../../../engine/math";
import { SCREEN_SIZE, type Context } from "./film";

/** What the films are drawn with. Coordinates come in flat lists, x and then y. */

export const { width: W, height: H } = SCREEN_SIZE;
export const TURN = Math.PI * 2;

/** How far along `from`-`to` it is, from 0 to 1. */
export const span = (value: number, from: number, to: number) => clamp((value - from) / (to - from), 0, 1);
export const smooth: Easing = (t) => t * t * (3 - 2 * t);
export const slowDown: Easing = (t) => 1 - (1 - t) ** 3;

/** Always the same number for the same seed, from 0 to 1. */
export const scatter = (seed: number) => {
	const value = Math.sin(seed * 127.1 + 3.7) * 43758.5453;
	return value - Math.floor(value);
};

/** A number that goes through several values, each at its time. */
export const along = (time: number, points: readonly (readonly [time: number, value: number])[]) => {
	for (let i = 1; i < points.length; i++) {
		const [from, start] = points[i - 1];
		const [to, end] = points[i];
		if (time < to) return lerp(start, end, smooth(span(time, from, to)));
	}
	return points[points.length - 1][1];
};

export const rect = (context: Context, x: number, y: number, width: number, height: number, fill: string | CanvasGradient) => {
	context.fillStyle = fill;
	context.fillRect(x, y, width, height);
};

export const oval = (context: Context, x: number, y: number, across: number, up: number, fill: string, turn = 0) => {
	context.fillStyle = fill;
	context.beginPath();
	context.ellipse(x, y, Math.max(0, across), Math.max(0, up), turn, 0, TURN);
	context.fill();
};

const trace = (context: Context, points: readonly number[]) => {
	context.beginPath();
	for (let i = 0; i < points.length; i += 2) context.lineTo(points[i], points[i + 1]);
};

export const shape = (context: Context, fill: string, ...points: number[]) => {
	context.fillStyle = fill;
	trace(context, points);
	context.fill();
};

export const line = (context: Context, color: string, width: number, ...points: number[]) => {
	context.strokeStyle = color;
	context.lineWidth = width;
	context.lineCap = context.lineJoin = "round";
	trace(context, points);
	context.stroke();
};

export const sky = (context: Context, height: number, ...colors: string[]) => {
	const gradient = context.createLinearGradient(0, 0, 0, height);
	colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
	rect(context, 0, 0, W, height, gradient);
};

export const write = (context: Context, words: string, x: number, y: number, size: number, fill: string, align: CanvasTextAlign = "center") => {
	context.font = `${size}px DotGothic16, monospace`;
	context.textAlign = align;
	context.fillStyle = fill;
	context.fillText(words, x, y);
};

/** Draws with its 0, 0 somewhere else. A negative size turns it to look the other way. */
export const place = (context: Context, x: number, y: number, size: number, turn: number, draw: () => void) => {
	context.save();
	context.translate(x, y);
	context.rotate(turn);
	context.scale(size, Math.abs(size));
	draw();
	context.restore();
};

export const faded = (context: Context, amount: number, draw: () => void) => {
	context.save();
	context.globalAlpha *= clamp(amount, 0, 1);
	draw();
	context.restore();
};

const BLAST_LASTS = 1.3;
/** From fire to smoke, by how much of it is over. */
const FIRE = [[0.16, "#fff6cf"], [0.3, "#ffc23a"], [0.48, "#f0702a"], [0.66, "#8a3a34"], [Infinity, "#3d2a3c"]] as const;

/** An explosion, `age` seconds after it goes off. */
export const explosion = (context: Context, x: number, y: number, age: number, size = 1, seed = 1) => {
	if (age < 0 || age > BLAST_LASTS) return;
	const over = age / BLAST_LASTS;
	const grown = slowDown(span(age, 0, 0.45));
	for (let i = 0; i < 9; i++) {
		const angle = scatter(seed + i) * TURN;
		const distance = (6 + scatter(seed + i + 20) * 15) * grown * size;
		const radius = (6 + scatter(seed + i + 40) * 6) * size * (0.35 + grown * 0.75) * (1 - over * 0.35);
		const cooled = over + scatter(seed + i + 60) * 0.18;
		const [, color] = FIRE.find(([until]) => cooled < until)!;
		faded(context, 1.35 - over * 1.3, () =>
			oval(context, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance * 0.8 - over * 20 * size, radius, radius, color)
		);
	}
	if (age < 0.1) oval(context, x, y, 24 * size, 24 * size, "#fffbe6");
	if (age >= 0.55) return;
	const reach = 44 * size * slowDown(span(age, 0, 0.6));
	for (let i = 0; i < 7; i++) {
		const angle = scatter(seed + i + 80) * TURN;
		const [across, up] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
		line(context, "#ffe08a", 1.4, x + across, y + up + age * 24, x + across * 0.82, y + up * 0.82 + age * 20);
	}
};

/** For shapes with curves: `trace` moves the pencil. */
export const curved = (context: Context, fill: string, trace: () => void) => {
	context.fillStyle = fill;
	context.beginPath();
	trace();
	context.fill();
};

export const stroke = (context: Context, color: string, width: number, trace: () => void) => {
	context.strokeStyle = color;
	context.lineWidth = width;
	context.beginPath();
	trace();
	context.stroke();
};

/** Draws only inside of a rectangle. */
export const within = (context: Context, x: number, y: number, width: number, height: number, draw: () => void) => {
	context.save();
	context.beginPath();
	context.rect(x, y, width, height);
	context.clip();
	draw();
	context.restore();
};

/** Words with their shadow, as titles had. */
export const title = (context: Context, words: string, x: number, y: number, size: number, fill: string, shadow: string, drop: readonly [number, number] = [2, 2]) => {
	write(context, words, x + drop[0], y + drop[1], size, shadow);
	write(context, words, x, y, size, fill);
};
