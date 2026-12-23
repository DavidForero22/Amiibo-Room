import type { CATALOGUE } from "../catalogue";
import { at, disc, drop, head, oval, paper, rays, rect, shape, stroke, times, type Ink } from "./ink";

const pot = (ink: Ink, line: Ink) => shape("M-16 -22H16L12 0H-12Z", ink) + rect(-19, -28, 38, 8, ink, 1.5) + stroke("M-15 -19H15", line, 1.8);

const flower = (x: number, y: number, size: number, petals: Ink, middle: Ink, count = 6) =>
	at(x, y, times(count, (i) => at(0, 0, oval(0, -9, 5, 7.5, petals), 1, (i * 360) / count)) + disc(0, 0, 5, middle), size);

const leaf = (x: number, y: number, size: number, ink: Ink, line: Ink, turn: number) =>
	at(x, y, shape("M0 0C-12 -8 -11 -24 0 -34C11 -24 12 -8 0 0Z", ink) + stroke("M0 -2V-26M0 -10L-5 -15M0 -10L5 -15M0 -18L-4 -22M0 -18L4 -22", line, 1.4), size, turn);

const can = (ink: Ink, line: Ink) =>
	stroke("M14 -26C34 -30 34 -6 14 -8", line, 4.5) + stroke("M-10 -30C-8 -44 12 -44 12 -30", line, 4) + shape("M-14 -8L-34 -34L-29 -37L-14 -22Z", ink) + shape("M-39 -32L-27 -42L-24 -37L-36 -28Z", line) + rect(-15, -31, 30, 31, ink, 3) + rect(-15, -22, 30, 4, line);

export const greenhouse = {
	spring:
		paper("a") + rays(50, 40, "p", 16) + stroke("M50 84V44", "k", 4) + leaf(50, 76, 0.82, "k", "p", -62) + leaf(50, 70, 0.82, "k", "p", 62) + flower(50, 36, 1.75, "b", "k", 8) + disc(50, 36, 5, "p") + at(50, 108, pot("k", "p"), 1.05) + flower(16, 18, 0.55, "k", "p") + flower(86, 20, 0.55, "k", "p") + flower(14, 92, 0.55, "k", "p") + flower(87, 90, 0.55, "k", "p"),
	constantGardener:
		paper("a") + at(62, 58, can("b", "k"), 1.25) + drop(17, 30, 0.45, "p") + drop(10, 42, 0.45, "p") + drop(20, 50, 0.45, "p") + drop(11, 60, 0.45, "p") + rect(0, 100, 100, 12, "k") + times(5, (i) => stroke(`M${11 + i * 19.5} 102V84`, "k", 3) + flower(11 + i * 19.5, 80, 0.72, i % 2 ? "b" : "p", "k")),
	livingLights:
		paper("k") + shape("M26 36H74Q84 42 84 54V94Q84 106 72 106H28Q16 106 16 94V54Q16 42 26 36Z", "a") + shape("M29 40H71Q80 45 80 55V93Q80 102 71 102H29Q20 102 20 93V55Q20 45 29 40Z", "k") + at(66, 24, rect(-22, -5, 44, 11, "b", 2), 1, 16) + rect(26, 34, 48, 5, "p", 2) +
		[[36, 60, 8], [58, 74, 9], [40, 88, 7], [66, 54, 6], [14, 18, 6], [38, 10, 5], [90, 60, 5], [88, 10, 5]].map(([x, y, r]) => disc(x, y, r, "a") + disc(x, y, r * 0.62, "p") + oval(x - 3, y - r * 0.8, 3, 1.6, "b") + oval(x + 3, y - r * 0.8, 3, 1.6, "b")).join(""),
	flyingPot:
		paper("a") + rays(50, 60, "p", 12) + shape("M34 66C20 62 8 50 4 32C16 30 28 38 36 52ZM66 66C80 62 92 50 96 32C84 30 72 38 64 52Z", "b") + stroke("M10 38L32 58M90 38L68 58", "k", 2) +
		rect(39, 16, 22, 52, "k", 11) + stroke("M40 48H30V36M60 42H70V30", "k", 7) + times(3, (i) => stroke(`M${45 + i * 5} 26V56`, "a", 1.4)) + flower(50, 15, 0.62, "b", "p") + at(50, 92, pot("b", "k"), 1.12) + stroke("M36 102H64M42 108H58", "k", 3),
	livelyForest:
		paper("k") + shape("M22 0H78L100 60V112H0V60Z", "b") + leaf(10, 112, 2.1, "a", "k", 6) + leaf(92, 112, 2.1, "a", "k", -6) + leaf(34, 112, 2.3, "k", "a", -8) + leaf(66, 112, 2.3, "k", "a", 8) +
		[[20, 42], [50, 28], [80, 42], [36, 58], [64, 58], [14, 76], [86, 76], [50, 74], [32, 96], [68, 96]].map(([x, y], i) => head(x, y, 0.86, i % 2 ? "p" : "b", (["ears", "sprout", "none", "horns", "bun"] as const)[i % 5], i % 2 ? "p" : "a")).join("") + leaf(50, 114, 0.9, "a", "k", 0) + leaf(20, 114, 0.7, "a", "k", 20) + leaf(80, 114, 0.7, "a", "k", -20),
} satisfies Record<keyof (typeof CATALOGUE)["greenhouse"], string>;
