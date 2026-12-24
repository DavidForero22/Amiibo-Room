import { clamp, lerp, smoothstep } from "../../engine/math";
import { SCREEN_SIZE } from "./televisionPicture";

/**
 * What cuts into the programme at 3:33, for a minute: somebody from very far
 * away has something to tell. A nod to the television of Animal Crossing.
 */

const { width: W, height: H } = SCREEN_SIZE;
const TURN = Math.PI * 2;
/** How long the cut lasts, in seconds. */
export const CUT = 1.4;
/** How long the usual picture takes to come back. */
export const COMING_BACK = 0.7;

/** The face, with a glimpse of their ship now and then. */
const ROUND = 15;
const GLIMPSES = [[5.4, 7], [11.6, 13]] as const;
/** When it starts to come closer, and when it is right there. */
const CLOSER = [44, 50] as const;

/** Pictures of snow per second. */
const SNOW_RATE = 14;
/** Height of the lines that slip out of place. */
const LINE = 5;

const PALE = "#dcd995";
/** Deeper than it looks: the glow of the screen lightens it. */
const RED = "#d4140e";
const DARK = "#070706";

/** Always the same number for the same seed, from 0 to 1. */
const scatter = (seed: number) => {
	const value = Math.sin(seed * 127.1) * 43758.5453;
	return value - Math.floor(value);
};

const createCanvas = () => {
	const canvas = document.createElement("canvas");
	canvas.width = W;
	canvas.height = H;
	return canvas;
};

const drawSnow = () => {
	const canvas = createCanvas();
	const context = canvas.getContext("2d")!;
	const image = context.createImageData(W, H);
	for (let i = 0; i < image.data.length; i += 8) {
		const grey = Math.random() ** 1.4 * 215;
		image.data.set([grey, grey, grey, 255, grey, grey, grey, 255], i);
	}
	context.putImageData(image, 0, 0);
	return canvas;
};

export interface StrangeSignal {
	/** `seconds` since it cut in. */
	draw: (seconds: number, isCalm: boolean) => void;
	/** The usual picture again. `seconds` since it was over. */
	drawEnd: (seconds: number, isCalm: boolean) => void;
	/** Snow over whatever is on the screen. `amount` goes from 0 to 1. */
	drawSnow: (seconds: number, amount: number, isCalm: boolean) => void;
	/** The face is on the screen, and saying something. */
	isSpeaking: (seconds: number) => boolean;
}

/** It cuts into what `drawUsual` draws. `isCalm` leaves the snow still and nothing jumping. */
export const createStrangeSignal = (
	canvas: HTMLCanvasElement, drawUsual: (context: CanvasRenderingContext2D) => void
): StrangeSignal => {
	const context = canvas.getContext("2d")!;
	const snow = Array.from({ length: 4 }, drawSnow);
	const spare = createCanvas();
	const copy = spare.getContext("2d")!;

	const cover = (seconds: number, amount: number, isCalm: boolean) => {
		const grain = isCalm ? 0 : Math.floor(seconds * SNOW_RATE);
		const y = Math.floor(scatter(grain) * H);
		context.globalAlpha = clamp(amount, 0, 1);
		for (const top of [y, y - H]) context.drawImage(snow[grain % snow.length], 0, top);
		context.globalAlpha = 1;
	};

	/** The picture rolls and some of its lines slip sideways. */
	const disturb = (seconds: number, amount: number, isCalm: boolean) => {
		if (isCalm || amount <= 0) return;
		copy.drawImage(canvas, 0, 0);
		const roll = amount > 0.5 ? Math.floor((seconds * 240) % H) : 0;
		const beat = Math.floor(seconds * 12);
		for (let y = 0; y < H; y += LINE) {
			const slip = scatter(beat + y) > 1 - amount * 0.3 ? (scatter(y * 2 + beat) - 0.5) * 70 : 0;
			const shift = (Math.sin(y * 0.07 + seconds * 11) * 9 + slip) * amount;
			context.drawImage(spare, 0, (y + roll) % H, W, LINE, shift, y, W, LINE);
		}
	};

	return {
		draw: (seconds, isCalm) => {
			const cut = seconds / CUT;
			if (cut < 1) {
				if (cut < 0.45) drawUsual(context);
				else drawFace(context, 0, isCalm);
				disturb(seconds, 1, isCalm);
				cover(seconds, cut < 0.2 ? 0.45 : lerp(0.94, 0.24, smoothstep(cut, 0.75, 1)), isCalm);
				return;
			}
			const time = seconds - CUT;
			if (isGlimpse(time)) drawShip(context, time, isCalm);
			else drawFace(context, time, isCalm);
			// Every so often the signal is nearly lost
			disturb(seconds, Math.max(0, 0.45 - time) + (Math.sin(time * 1.1) > 0.965 ? 0.4 : 0), isCalm);
			cover(seconds, 0.13, isCalm);
			if (isCalm) return;
			context.fillStyle = "rgba(255,255,255,.07)";
			context.fillRect(0, ((time * 38) % (H + 40)) - 40, W, 26);
		},
		drawEnd: (seconds, isCalm) => {
			drawUsual(context);
			disturb(seconds, 1 - seconds, isCalm);
			cover(seconds, (COMING_BACK - seconds) * 3, isCalm);
		},
		drawSnow: cover,
		isSpeaking: (seconds) => seconds > CUT && !isGlimpse(seconds - CUT) && speech(seconds - CUT) > 0.2,
	};
};

const isGlimpse = (time: number) => GLIMPSES.some(([from, to]) => time % ROUND > from && time % ROUND < to);

/** It talks in sentences, with pauses. From 0 to 1, how open its mouth is. */
const speech = (time: number) =>
	Math.sin(time * 1.5) + Math.sin(time * 0.63) > -0.45
		? clamp(Math.abs(Math.sin(time * 9)) * 0.7 + Math.sin(time * 23) * 0.4, 0, 1)
		: 0;

const oval = (context: CanvasRenderingContext2D, x: number, y: number, across: number, down: number, turn = 0) => {
	context.beginPath();
	context.ellipse(x, y, across, down, turn, 0, TURN);
	context.fill();
};

/** Someone made of light, too close to the camera. */
const drawFace = (context: CanvasRenderingContext2D, time: number, isCalm: boolean) => {
	const back = context.createRadialGradient(128, 96, 20, 128, 100, 170);
	back.addColorStop(0, "#55534b");
	back.addColorStop(1, "#24231f");
	context.fillStyle = back;
	context.fillRect(0, 0, W, H);

	const sway = isCalm ? 0 : 1;
	const size = isCalm ? 1 : 1 + 0.35 * smoothstep(time, ...CLOSER);
	const mouth = speech(time);
	const look = Math.sin(time * 0.8) * sway;
	context.save();
	context.translate(128 + Math.sin(time * 0.9) * 5 * sway, 92 + Math.sin(time * 1.7) * 2 * sway);
	context.scale(size, size);
	context.rotate(Math.sin(time * 0.7) * 0.04 * sway);

	context.shadowColor = PALE;
	context.shadowBlur = 12;
	context.strokeStyle = PALE;
	context.lineWidth = 7;
	context.lineJoin = "round";
	context.beginPath();
	for (const side of [-1, 1]) {
		context.moveTo(side * 10, 66);
		context.quadraticCurveTo(side * 10, 86, side * 46, 118);
	}
	context.stroke();
	context.beginPath();
	context.moveTo(0, 76);
	context.bezierCurveTo(-30, 65, -78, 15, -72, -26);
	context.bezierCurveTo(-66, -81, 66, -81, 72, -26);
	context.bezierCurveTo(78, 15, 30, 65, 0, 76);
	context.closePath();
	context.stroke();
	context.shadowBlur = 0;
	context.fillStyle = "#35332c";
	context.fill();

	context.shadowColor = RED;
	context.shadowBlur = 14;
	context.fillStyle = RED;
	const open = time % 3.4 < 0.13 ? 0.12 : 1;
	for (const side of [-1, 1]) oval(context, side * 31 + look * 3, -10, 17, 28 * open, side * 0.5);
	oval(context, look * 2, 44, 6 + mouth * 3, 3 + mouth * 8);
	context.restore();
};

/** Their ship, and what is under it is this very house. */
const drawShip = (context: CanvasRenderingContext2D, time: number, isCalm: boolean) => {
	context.fillStyle = "#191a17";
	context.fillRect(0, 0, W, H);
	const x = 128 + (isCalm ? 0 : Math.sin(time * 2) * 10);
	context.fillStyle = "rgba(226,222,160,.3)";
	context.beginPath();
	context.moveTo(x - 24, 64);
	context.lineTo(x + 24, 64);
	context.lineTo(178, 176);
	context.lineTo(78, 176);
	context.fill();

	context.fillStyle = DARK;
	context.fillRect(0, 175, W, H);
	context.fillRect(102, 142, 52, 34);
	context.fillRect(142, 120, 7, 16);
	context.beginPath();
	context.moveTo(96, 143);
	context.lineTo(128, 120);
	context.lineTo(160, 143);
	context.fill();
	context.fillStyle = "#d6cf8e";
	for (const [left, top] of [[109, 147], [124, 147], [139, 147], [109, 162], [139, 162]]) context.fillRect(left, top, 8, 8);

	context.fillStyle = "#8f8e6c";
	oval(context, x, 48, 22, 22);
	context.fillStyle = "#c9c69a";
	oval(context, x, 58, 54, 15);
	context.fillStyle = "#4f566b";
	oval(context, x, 63, 41, 8.5);
	const lit = isCalm ? 0 : Math.floor(time * 2);
	for (let i = 0; i < 5; i++) {
		context.fillStyle = (i + lit) % 3 ? RED : "#5a2020";
		oval(context, x + (i - 2) * 18.7, 60, 4, 3.4);
	}
};
