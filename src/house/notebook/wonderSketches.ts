/** The pencil drawing of each wonder. */
import type { WonderId } from "../telescope/wonders";
import type { Pencil, Point } from "./Pencil";

const CENTER: Point = [150, 106];
const PENCIL = "var(--notebook-pencil)";
const RED = "var(--notebook-red)";

const at = (x: number, y: number): Point => [CENTER[0] + x, CENTER[1] + y];

/** An oval leaning `tilt` radians, as a path. */
const oval = (x: number, y: number, rx: number, ry: number, tilt: number, from = 0, to = Math.PI * 2) =>
	Array.from({ length: 29 }, (_, i) => {
		const angle = from + ((to - from) * i) / 28;
		const [a, b] = [Math.cos(angle) * rx, Math.sin(angle) * ry];
		const [px, py] = at(x + a * Math.cos(tilt) - b * Math.sin(tilt), y + a * Math.sin(tilt) + b * Math.cos(tilt));
		return `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
	}).join("");

const DRAWINGS: Record<WonderId, (pencil: Pencil, width: number) => void> = {
	andromeda: (pencil, width) => {
		for (const [rx, ry, weight] of [[104, 36, 1], [72, 24, 0.7], [42, 14, 0.6]]) pencil.path(oval(0, 0, rx, ry, -0.66), { width: width * weight });
		pencil.dot(CENTER, 11, PENCIL);
		pencil.loop(at(15, 30), 7, 7, { width: width * 0.8 });
		pencil.loop(at(-38, -46), 15, 8, { width: width * 0.8 });
	},
	magellanicCloud: (pencil, width) => {
		pencil.path("M70 112C52 66 108 34 152 48S250 62 236 112S188 190 134 170S80 150 70 112Z", { width });
		pencil.path(oval(-4, 16, 52, 13, -0.35), { width: width * 0.8 });
		for (const [x, y] of [[-14, 12], [6, 8], [22, -2], [-30, 22]]) pencil.line(at(x, y + 6), at(x + 12, y + 1), { width: width * 0.6 });
		pencil.star(at(-42, -22), 15);
		pencil.dot(at(-42, -22), 4, RED);
	},
	orionNebula: (pencil, width) => {
		pencil.path("M46 150Q70 96 120 90Q116 60 152 62Q192 56 190 94Q232 100 252 160Q214 128 184 140Q150 178 116 138Q86 126 46 150Z", { width });
		pencil.path("M96 76Q120 84 138 100", { width: width * 2 });
		pencil.loop(at(-10, -62), 15, 12, { width: width * 0.8 });
		for (const [x, y] of [[-6, 0], [5, -4], [8, 8], [-4, 10]]) pencil.dot(at(x, y), 3.2, PENCIL);
	},
	helix: (pencil, width) => {
		pencil.path(oval(-8, -4, 74, 62, -0.5), { width });
		pencil.path(oval(9, 5, 72, 60, -0.5), { width: width * 0.6 });
		pencil.path(oval(0, 0, 44, 37, -0.5), { width });
		for (let i = 0; i < 22; i++) {
			const angle = (i / 22) * Math.PI * 2;
			pencil.line(at(Math.cos(angle) * 46, Math.sin(angle) * 39), at(Math.cos(angle) * 60, Math.sin(angle) * 51), { width: width * 0.5 });
		}
		pencil.dot(CENTER, 4, PENCIL);
	},
	butterfly: (pencil, width) => {
		pencil.path("M144 100Q110 66 52 46Q76 90 56 100Q80 116 54 164Q112 148 144 114", { width });
		pencil.path("M156 98Q196 68 250 54Q224 94 246 108Q220 124 244 168Q190 146 156 114", { width });
		for (const [x, y] of [[-70, -38], [-76, 0], [-68, 40], [74, -34], [76, 6], [70, 42]]) pencil.line(at(x * 0.2, y * 0.2), at(x * 0.8, y * 0.8), { width: width * 0.5 });
		pencil.path("M146 58Q138 106 154 154", { width: width * 2.6 });
	},
	pleiades: (pencil) => {
		for (const [x, y, radius] of [[-14, 10, 17], [-52, 20, 11], [26, 8, 12], [14, -18, 11], [8, 40, 10], [30, -36, 9], [-56, 2, 7], [38, -12, 6]]) pencil.star(at(x, y), radius);
		for (const [x, y] of [[-30, 46], [-2, 58], [-48, 44]]) pencil.line(at(x, y), at(x + 34, y - 22), { width: 0.9 });
	},
	ton618: (pencil, width) => {
		// The shadow, the disc bent over it and under it, and a jet from each pole
		pencil.dot(CENTER, 27, PENCIL);
		pencil.loop(CENTER, 33, 33, { width: width * 0.8 });
		pencil.path(oval(0, 0, 48, 48, 0, Math.PI * 1.02, Math.PI * 1.98), { width });
		pencil.path(oval(0, 0, 62, 60, 0, Math.PI * 1.08, Math.PI * 1.92), { width: width * 0.6 });
		pencil.path(oval(0, 2, 44, 40, 0, 0.3, Math.PI - 0.3), { width: width * 0.6 });
		pencil.path(oval(0, 11, 104, 27, 0), { width });
		pencil.path(oval(0, 12, 70, 17, 0, 0, Math.PI), { width: width * 0.7 });
		for (const side of [-1, 1]) {
			const from = side < 0 ? -64 : 50;
			for (const lean of [-9, 0, 9]) pencil.line(at(0, from), at(lean, side * 104), { width: width * (lean ? 0.5 : 1) });
		}
	},
	blackHole: (pencil, width) => {
		pencil.dot(CENTER, 27, PENCIL);
		for (const radius of [36, 44, 62]) pencil.loop(CENTER, radius, radius, { width: radius === 62 ? width * 0.6 : width });
		pencil.path(oval(0, 0, 53, 53, 0, 0.5, 2.5), { width: width * 3 });
		pencil.line(at(58, -28), at(112, -54), { width: width * 0.8 });
	},
	pulsar: (pencil, width) => {
		pencil.dot(CENTER, 10, PENCIL);
		for (const way of [-1, 1]) {
			pencil.line(CENTER, at(way * 20, way * -92), { width });
			pencil.line(CENTER, at(way * 62, way * -76), { width });
			pencil.path(oval(way * 34, way * 16, 34, 24, 0.45), { width: width * 0.6 });
		}
	},
	supernova: (pencil, width) => {
		for (const [x, y] of [[-10, -40], [12, 42]]) pencil.path(oval(x, y, 76, 48, -0.12), { width: width * 0.6 });
		for (let i = 0; i < 18; i++) {
			const angle = (i / 18) * Math.PI * 2;
			pencil.dot(at(Math.cos(angle) * 50, Math.sin(angle) * 33), i % 4 ? 3.4 : 5.6, i % 4 ? PENCIL : RED);
		}
		pencil.loop(at(0, -7), 8, 9, { width });
		pencil.loop(at(0, 9), 9, 7, { width });
	},
	interstellarComet: (pencil, width) => {
		pencil.path(oval(16, -10, 36, 27, -0.55), { width });
		pencil.dot(at(22, -14), 9, PENCIL);
		for (const [fromY, toX, toY] of [[-22, -92, 24], [0, -96, 58], [20, -66, 72]]) pencil.line(at(-4, fromY * 0.8 + 6), at(toX, toY), { width: width * 0.7 });
		for (let i = 0; i < 5; i++) pencil.line(at(48 + i * 18, -30 - i * 9), at(58 + i * 18, -35 - i * 9), { width: width * 0.7 });
	},
	kleopatra: (pencil, width) => {
		pencil.path("M70 118Q54 80 92 82Q116 82 124 98Q150 100 178 92Q188 62 222 72Q252 84 236 112Q232 138 202 134Q182 132 174 118Q150 116 126 126Q114 152 88 146Q66 140 70 118Z", { width });
		for (const [x, y, radius] of [[-62, 4, 8], [-48, 28, 5], [62, -16, 9], [52, 16, 5]]) pencil.loop(at(x, y), radius, radius * 0.8, { width: width * 0.7 });
		pencil.dot(at(86, -60), 7, PENCIL);
		pencil.dot(at(-84, 62), 5.5, PENCIL);
	},
	twoSuns: (pencil, width) => {
		pencil.path(oval(0, 0, 100, 42, 0), { width: width * 0.7 });
		pencil.loop(at(6, -2), 22, 22);
		pencil.loop(at(-30, 8), 11, 11, { ink: "red", width });
		for (let i = 0; i < 9; i++) {
			const angle = (i / 9) * Math.PI * 2;
			pencil.line(at(6 + Math.cos(angle) * 27, -2 + Math.sin(angle) * 27), at(6 + Math.cos(angle) * 36, -2 + Math.sin(angle) * 36), { width: width * 0.6 });
		}
		pencil.loop(at(76, 28), 12, 12);
		pencil.line(at(66, 25), at(87, 30), { width: width * 0.6 });
	},
	voyager: (pencil, width) => {
		pencil.loop(at(0, -30), 58, 34);
		pencil.loop(at(0, -30), 26, 15, { width: width * 0.6 });
		for (const [x, y] of [[-40, -54], [40, -54], [0, 4]]) pencil.line(at(x, y), at(0, -52), { width: width * 0.6 });
		pencil.path("M126 110L174 110L170 136L130 136Z", { width });
		pencil.dot(at(0, 17), 9, RED);
		// Only in the sheet: in the index there is no room for words
		if (width < 4) pencil.word(at(78, 84));
		pencil.line(at(24, 18), at(118, 56), { width });
		pencil.line(at(-24, 16), at(-68, 46), { width });
		for (let i = 0; i < 3; i++) pencil.loop(at(-76 - i * 13, 51 + i * 8), 7, 8, { width: width * 0.8 });
		pencil.line(at(24, 6), at(90, -20), { width });
		pencil.path("M236 74L262 76L260 96L234 94Z", { width: width * 0.8 });
		pencil.line(at(-6, 30), at(-46, 98), { width: width * 0.5 });
		pencil.line(at(6, 30), at(36, 100), { width: width * 0.5 });
	},
};

/** `width` of the pencil: thick strokes for the little drawings of the index. */
export const drawWonder = (pencil: Pencil, id: WonderId, width: number) => DRAWINGS[id](pencil, width);
