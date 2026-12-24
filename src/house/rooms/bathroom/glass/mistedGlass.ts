import { approach, clamp, lerp, randomBetween } from "../../../engine/math";
import { APPARITION, createShadow } from "./apparition";
import type { Stroke } from "./handwriting";
import { drawReflection, drawYou, GLASS } from "./reflection";

/** Pixels for each unit of GLASS. */
const DETAIL = 0.75;
const FINGER = 26;
/** Below this points are too close to matter, in widths of the mirror. */
const FINE = 0.004;

interface Drip {
	x: number;
	y: number;
	left: number;
	width: number;
}

const layer = (detail = DETAIL) => {
	const canvas = document.createElement("canvas");
	canvas.width = GLASS.width * detail;
	canvas.height = GLASS.height * detail;
	const context = canvas.getContext("2d")!;
	context.scale(detail, detail);
	context.imageSmoothingQuality = "high";
	return context;
};

/** The glass of the mirror: what it reflects, and mist where a finger can write. */
export const createMistedGlass = (out: CanvasRenderingContext2D) => {
	const { width, height } = GLASS;
	const all = [0, 0, width, height] as const;
	out.scale(DETAIL, DETAIL);
	const room = { day: layer(), night: layer() };
	drawReflection(room.day, false);
	drawReflection(room.night, true);
	const drawShadow = createShadow();
	const sharp = layer();
	const milk = layer();
	const [small, middle] = [layer(1 / 20), layer(1 / 5)];
	const drops = layer();
	for (let i = 0; i < 900; i++) {
		drops.fillStyle = `rgba(${i % 3 ? "235,248,248" : "60,90,94"},${randomBetween(0.05, 0.18)})`;
		drops.beginPath();
		drops.ellipse(randomBetween(0, width), randomBetween(0, height), randomBetween(1, 5), randomBetween(1, 6), 0, 0, Math.PI * 2);
		drops.fill();
	}
	/** Opaque where there is mist. */
	const mask = layer();

	let drips: Drip[] = [];
	const wipe = (draw: (context: CanvasRenderingContext2D) => void) => {
		mask.save();
		mask.globalCompositeOperation = "destination-out";
		mask.lineCap = mask.lineJoin = "round";
		draw(mask);
		mask.restore();
	};
	const drag = (points: Stroke) => wipe((context) => {
		for (const [thick, alpha] of [[FINGER * 1.35, 0.35], [FINGER, 1]]) {
			context.lineWidth = thick;
			context.globalAlpha = alpha;
			context.beginPath();
			// A single touch is a line from a point to itself
			[points[0], ...points].forEach(([x, y]) => context.lineTo(x * width, y * width));
			context.stroke();
		}
	});
	const cover = () => {
		mask.fillStyle = "#000";
		mask.fillRect(...all);
	};
	cover();

	const glass = {
		strokes: [] as Stroke[],
		/** Mist there is, from 0 to 1. */
		mist: 0,
		/** 1 with somebody in front of it. */
		closeness: 0,
		lean: 0,

		press(x: number, y: number) {
			glass.strokes.push([[x, y]]);
			drag([[x, y]]);
		},
		/** @returns false if the finger is where it was. */
		drag(x: number, y: number) {
			const stroke = glass.strokes.at(-1)!;
			const last = stroke.at(-1)!;
			if (Math.hypot(x - last[0], y - last[1]) < FINE) return false;
			stroke.push([x, y]);
			drag([last, [x, y]]);
			return true;
		},
		/** Now and then a drop runs down from the end of a stroke. */
		lift() {
			if (Math.random() < 0.45) return;
			const [x, y] = glass.strokes.at(-1)!.reduce((lowest, point) => (point[1] > lowest[1] ? point : lowest));
			drips.push({ x: x * width, y: y * width, left: randomBetween(50, 220), width: randomBetween(5, 10) });
		},
		/** Leaves it with nothing written: clean, or all of it covered in mist. */
		reset(isMisted: boolean) {
			glass.strokes = [];
			drips = [];
			if (isMisted) cover();
			else mask.clearRect(...all);
		},
		/** The mist comes in from the edges. `progress` goes from 0 to 1. */
		creepIn(progress: number, dt: number) {
			const edge = lerp(900, 0, progress);
			const gradient = mask.createRadialGradient(width / 2, height / 2, edge * 0.55, width / 2, height / 2, edge + 60);
			gradient.addColorStop(0, `rgba(0,0,0,${clamp((progress - 0.64) * 2.5, 0, 1) * dt * 5})`);
			gradient.addColorStop(1, `rgba(0,0,0,${dt * 4})`);
			mask.fillStyle = gradient;
			mask.fillRect(...all);
		},
		step(dt: number) {
			for (const drip of drips) {
				const fall = Math.min(drip.left, dt * (30 + drip.width * 9));
				wipe((context) => context.fillRect(drip.x - drip.width / 2, drip.y, drip.width, fall + 1));
				drip.y += fall;
				drip.left -= fall;
			}
			drips = drips.filter(({ left }) => left > 0);
		},
		/** `light` is the power of the lamps, and `scene` the second of the apparition, if there is one. */
		draw(isNight: boolean, light: number, scene: number | null) {
			sharp.drawImage((isNight ? room.night : room.day).canvas, ...all);
			sharp.fillStyle = `rgba(1,5,7,${(1 - light) * 0.94})`;
			sharp.fillRect(...all);
			if (scene !== null && APPARITION.isSeenAt(scene)) drawShadow(sharp);
			drawYou(sharp, glass.lean, glass.closeness);
			out.globalAlpha = 1;
			out.drawImage(sharp.canvas, ...all);
			if (glass.mist < 0.01) return;

			// Through the mist it is all a blur
			small.drawImage(sharp.canvas, ...all);
			for (const [x, y, alpha] of [[0, 0, 1], [30, 15, 0.5], [-30, -15, 0.34], [15, -30, 0.25], [-15, 30, 0.2]]) {
				middle.globalAlpha = alpha;
				middle.drawImage(small.canvas, x, y, width, height);
			}
			milk.globalCompositeOperation = "copy";
			milk.drawImage(middle.canvas, ...all);
			milk.globalCompositeOperation = "source-over";
			const lit = lerp(0.1, 1, light);
			milk.fillStyle = `rgba(${Math.round(188 * lit)},${Math.round(208 * lit)},${Math.round(205 * lit)},${0.3 + glass.mist * 0.5})`;
			milk.fillRect(...all);
			milk.globalAlpha = light;
			milk.drawImage(drops.canvas, ...all);
			milk.globalAlpha = 1;
			milk.globalCompositeOperation = "destination-in";
			milk.drawImage(mask.canvas, ...all);
			out.globalAlpha = clamp(glass.mist * 1.5, 0, 1) * (1 - (scene === null ? 0 : APPARITION.clearingAt(scene)));
			out.drawImage(milk.canvas, ...all);
		},
		/** Leans towards `goal` as heads do, a little late. */
		leanTo(goal: number, dt: number) {
			glass.lean = approach(glass.lean, goal, 3, dt);
		},
	};
	return glass;
};

export const GLASS_PIXELS = { width: GLASS.width * DETAIL, height: GLASS.height * DETAIL };
