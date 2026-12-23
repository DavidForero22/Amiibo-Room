import type { CATALOGUE } from "../catalogue";
import { at, disc, figure, paper, rays, rect, ring, shape, stroke, times, type Ink } from "./ink";

/** Books in a row, with their feet on the line. */
const books = (x: number, y: number, count: number, inks: readonly Ink[], line: Ink, size = 1) =>
	times(count, (i) => rect(x + i * 8 * size, y - [24, 20, 26, 22, 25, 19][i % 6] * size, 7 * size, [24, 20, 26, 22, 25, 19][i % 6] * size, inks[i % inks.length]) + rect(x + i * 8 * size, y - 15 * size, 7 * size, 2.4 * size, line));

export const library = {
	aroundTheWorld:
		paper("b") + rays(50, 48, "p", 14) + ring(50, 46, 38, "k", 4.5) + disc(50, 46, 31, "a") + shape("M30 28Q38 18 50 20L54 30L44 36L48 44L38 50L30 42L22 44Q22 34 30 28ZM58 44L72 40L78 50Q76 62 66 70L58 62ZM40 60L50 62L48 74Q40 74 34 68Z", "p") + rect(46, 84, 8, 14, "k") + rect(28, 98, 44, 8, "k", 3) + disc(50, 7, 4, "k") + disc(50, 85, 4, "k") + stroke("M6 64Q30 88 66 74", "b", 3) + at(80, 66, shape("M14 -8L-14 2L-4 5L0 12L4 7L10 9Z", "k")),
	bookworm:
		paper("a") + rect(0, 0, 100, 6, "k") + books(1, 38, 12, ["p", "b", "k"], "a", 1.05) + rect(0, 38, 100, 5, "k") + books(1, 76, 12, ["k", "p", "b"], "a", 1.05) + rect(0, 76, 100, 5, "k") + rect(0, 81, 100, 31, "k") + stroke("M34 106L46 6M62 106L70 6", "b", 5) + times(6, (i) => stroke(`M${36 + i * 1.9} ${96 - i * 16}H${63 + i * 1.2}`, "b", 4)) +
		stroke("M58 80Q82 88 80 66", "p", 3) + shape("M32 78C30 52 40 44 50 44S68 54 66 78Z", "p") + disc(38, 40, 8, "p") + disc(60, 40, 8, "p") + disc(38, 40, 4.4, "b") + disc(60, 40, 4.4, "b") + shape("M36 48A13 13 0 0 1 62 48Q58 60 49 62Q40 60 36 48Z", "p") + disc(44, 49, 2, "k") + disc(54, 49, 2, "k") + disc(49, 58, 2.6, "k"),
	readingRoom:
		paper("k") + shape("M50 22L98 100H2Z", "b") + stroke("M50 0V12", "p", 3) + shape("M34 26Q36 10 50 10T66 26Z", "a") + rect(32, 24, 36, 4, "p", 2) + figure(50, 90, 1.32, { body: "a", hat: "bun", trim: "k" }) + shape("M50 74L28 68V88L50 94L72 88V68Z", "p") + stroke("M50 75V93", "k", 2.4) + stroke("M33 75L45 78M33 81L45 84M55 78L67 75M55 84L67 81", "a", 1.8) + rect(0, 98, 100, 14, "a"),
	knowledge:
		paper("b") + rays(50, 34, "p", 16) + rect(14, 48, 72, 64, "k") + rect(10, 44, 80, 7, "k", 1) + books(20, 78, 7, ["a", "p", "b"], "k", 1.04) + rect(18, 78, 64, 4, "a") + books(20, 110, 7, ["p", "b", "a"], "k", 1.04) + figure(50, 46, 1.02, { body: "a", hat: "none" }) + shape("M50 -1L68 6L50 13L32 6Z", "k") + stroke("M64 7V17", "k", 2) + disc(64, 18, 2.2, "a"),
} satisfies Record<keyof (typeof CATALOGUE)["library"], string>;
