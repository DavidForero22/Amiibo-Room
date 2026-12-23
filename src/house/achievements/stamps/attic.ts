import type { CATALOGUE } from "../catalogue";
import { at, cloud, cushion, disc, figure, notes, oval, paper, rays, rect, ring, shape, star, stroke, times, word, type Ink } from "./ink";

const duck = (ink: Ink, beak: Ink) =>
	shape("M-24 -6C-28 -14 -26 -20 -24 -22C-20 -16 -14 -14 -4 -15C-10 -34 18 -40 20 -20C20 -14 17 -12 17 -10C24 -4 20 8 8 8H-10C-18 8 -22 2 -24 -6Z", ink) + shape("M18 -24L31 -21L19 -16Z", beak) + disc(10, -24, 2.4, beak);

/** The toy engine, looking to the right. */
const engine = (body: Ink, line: Ink, light: Ink) =>
	rect(-22, -30, 16, 24, body, 1) + rect(-25, -34, 22, 5, line, 1) + rect(-18, -26, 8, 9, light) + rect(-8, -22, 26, 16, body, 5) + rect(8, -33, 7, 12, line) + rect(6, -36, 11, 4, line) + rect(-24, -8, 46, 5, line) + disc(-14, -2, 6, line) + disc(1, -2, 5, line) + disc(13, -2, 5, line) + disc(-14, -2, 2, light) + disc(1, -2, 1.7, light) + disc(13, -2, 1.7, light) + shape("M20 -8L29 2H20Z", line);

export const attic = {
	whatsInside:
		paper("k") + rays(50, 66, "b", 14) + shape("M14 50L20 24Q50 8 80 24L86 50Z", "a") + shape("M20 47L25 28Q50 15 75 28L80 47Z", "k") + shape("M20 62L30 20H70L80 62Z", "b") + word(50, 58, 42, "?", "p") + rect(10, 62, 80, 42, "a", 2) + rect(10, 62, 80, 7, "p") + rect(20, 62, 7, 42, "p") + rect(73, 62, 7, 42, "p") + rect(43, 62, 14, 17, "k", 2) + disc(50, 69, 2.6, "b") + rect(0, 104, 100, 8, "p"),
	hoarder:
		paper("b") + rays(50, 100, "p", 12) + cushion(50, 98, 88, 20, "a", "k") + rect(14, 66, 30, 23, "k", 3) + rect(18, 70, 17, 15, "p", 2) + disc(39.5, 75, 1.8, "a") + at(68, 80, duck("p", "k"), 0.95) + stroke("M22 66L16 56M22 66L30 56", "k", 2.4) + at(56, 52, rect(-10, -14, 20, 27, "k") + rect(-7, -10, 14, 12, "a"), 1, -12) + rect(28, 40, 14, 25, "p", 2) + rect(28, 45, 14, 13, "a") + at(48, 28, disc(0, 0, 11, "a") + ring(0, 0, 11, "k", 3) + disc(0, 0, 3, "k")) + star(78, 40, 8, "k"),
	ballerina:
		paper("a") + rays(50, 44, "p", 16) + shape("M14 74L22 22H78L86 74Z", "k") + shape("M20 70L27 27H73L80 70Z", "b") + rect(10, 74, 80, 30, "k", 2) + rect(15, 79, 70, 20, "a") + times(5, (i) => shape(`M${22 + i * 14} 84l5 5l-5 5l-5 -5Z`, "p")) +
		stroke("M50 73V62M50 62L40 67", "p", 3) + stroke("M46 48Q32 38 48 24M54 48Q68 38 52 24", "p", 2.8) + shape("M27 63Q50 46 73 63Q50 70 27 63Z", "a") + shape("M46 57L45 45H55L54 57Z", "a") + disc(50, 37, 6.5, "p") + disc(50, 29.5, 3.6, "k") +
		shape("M43.5 36A6.5 6.5 0 0 1 56.5 36Q50 32 43.5 36Z", "k") + notes(86, 16, 0.75, "k") + notes(14, 16, 0.75, "k"),
	stationMaster:
		paper("b") + oval(50, 74, 46, 34, "k") + oval(50, 74, 36, 25, "b") +
		times(20, (i) => at(50 + 41 * Math.cos((i / 20) * Math.PI * 2), 74 + 29.5 * Math.sin((i / 20) * Math.PI * 2), rect(-5.5, -1.5, 11, 3, "a"), 1, (i / 20) * 360)) +
		figure(50, 94, 1.05, { body: "a", hat: "cap", trim: "k" }) + stroke("M59 77L69 68", "a", 4.4) + disc(71, 65, 6.5, "k") + disc(71, 65, 3.6, "p") + at(48, 44, engine("a", "k", "p"), 0.95) + cloud(76, 9, 0.6, "p") + disc(63, 7, 2.6, "p"),
	levelCrossing:
		paper("a") + rect(0, 88, 100, 24, "k") + times(8, (i) => rect(2 + i * 13, 90, 6, 16, "a")) + rect(0, 93, 100, 3.4, "p") + rect(0, 101, 100, 3.4, "p") + at(28, 91, engine("b", "k", "p"), 1.05) + figure(80, 97, 1.05, { body: "p", hat: "sprout", trim: "p", isScared: true, base: "b" }) + rect(48, 16, 4, 38, "k") + at(50, 22, rect(-26, -4.5, 52, 9, "p", 1) + rect(-26, -4.5, 10, 9, "k") + rect(16, -4.5, 10, 9, "k"), 1, 32) + at(50, 22, rect(-26, -4.5, 52, 9, "p", 1) + rect(-26, -4.5, 10, 9, "k") + rect(16, -4.5, 10, 9, "k"), 1, -32),
	upstairsNeighbour:
		paper("b") + stroke("M0 0L50 30L100 0M50 -2V30M0 34L50 30M100 34L50 30", "p", 2) + stroke("M-2 14Q16 16 24 -2M76 -2Q84 16 102 14M8 32Q24 28 30 18Q42 16 50 16Q58 16 70 18Q76 28 92 32", "p", 2) + stroke("M50 28V60", "k", 2) +
		stroke("M36 66L18 54L10 68M34 74L14 74L8 90M38 82L22 92L20 106M64 66L82 54L90 68M66 74L86 74L92 90M62 82L78 92L80 106", "k", 4) + disc(50, 76, 20, "k") + disc(42, 72, 7, "p") + disc(58, 72, 7, "p") + disc(43, 74, 3.2, "k") + disc(57, 74, 3.2, "k") + stroke("M43 85Q50 91 57 85", "a", 3) + shape("M50 58L40 51V64ZM50 58L60 51V64Z", "a"),
} satisfies Record<keyof (typeof CATALOGUE)["attic"], string>;
