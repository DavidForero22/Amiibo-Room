import type { CATALOGUE } from "../catalogue";
import { at, bulb, disc, figure, moon, notes, paper, rays, rect, shape, star, stroke, times, type Ink } from "./ink";

/** A tyre lying down, with the middle of its foot at 0 0. */
const tyre = (ink: Ink, line: Ink) =>
	rect(-31, -19, 62, 19, ink, 8) + times(7, (i) => stroke(`M${-23 + i * 7.7} -14V-5`, line, 2));

export const garage = {
	ejectorSeat:
		paper("b") + rays(50, 70, "p", 14) + shape("M6 84Q8 72 20 72H80Q92 72 94 84V100H6Z", "a") + rect(4, 92, 92, 9, "k", 3) + rect(12, 100, 16, 10, "k", 2) + rect(72, 100, 16, 10, "k", 2) + disc(20, 84, 6.5, "p") + disc(80, 84, 6.5, "p") + rect(34, 78, 32, 10, "k", 2) + stroke("M42 79V87M50 79V87M58 79V87", "a", 2) +
		shape("M16 70L24 54H76L84 70Z", "k") + shape("M22 67L28 57H72L78 67Z", "a") + figure(28, 47, 0.96, { body: "a", hat: "ears", trim: "a", turn: -18, hasArmsUp: true }) + figure(70, 44, 0.96, { body: "k", hat: "none", turn: 18, hasArmsUp: true, base: "a" }),
	moonlight:
		paper("k") + rect(12, 6, 76, 30, "a") + times(3, (i) => stroke(`M12 ${14 + i * 9}H88`, "k", 2)) + rect(16, 36, 68, 44, "a") + rect(16, 38, 68, 42, "k") + moon(63, 57, 14, "b") + star(27, 48, 3.4, "p") + star(44, 52, 2.6, "p") + star(78, 44, 2.6, "p") + shape("M16 80H84L100 112H0Z", "p") + shape("M24 98L6 112H28L38 104Z", "a") + figure(32, 104, 1.1, { body: "a", face: "b", hat: "ears", trim: "a" }),
	fineTuning:
		paper("a") + stroke("M66 34L88 6", "k", 3.4) + disc(89, 5, 3.4, "k") + rect(6, 34, 88, 58, "k", 8) + rect(12, 40, 76, 46, "b", 4) + rect(17, 45, 66, 12, "p", 2) + times(10, (i) => rect(20 + i * 6.5, 47, 1.4, i % 3 ? 4 : 7, "k")) + rect(55, 43, 3, 16, "a") + disc(32, 72, 11, "k") + stroke("M25 69H39M24 73H40M27 77H37", "b", 1.8) + disc(64, 72, 7, "k") + disc(79, 72, 4.5, "k") + stroke("M64 72L68 67.5", "p", 2) + notes(28, 18, 0.95, "p") + rect(14, 92, 12, 6, "k") + rect(74, 92, 12, 6, "k"),
	backOnThePile:
		paper("p") + rect(0, 98, 100, 14, "a") + at(50, 104, tyre("k", "p"), 1.12) + at(50, 82, tyre("k", "b"), 1.12) + at(50, 60, tyre("k", "p"), 1.12) + at(56, 32, disc(0, 0, 23, "k") + disc(0, 0, 13, "b") + disc(0, 0, 5, "k") + times(5, (i) => at(0, 0, disc(0, -9, 1.8, "k"), 1, i * 72)) + times(12, (i) => at(0, 0, rect(-1, -23, 2, 5, "p"), 1, i * 30))) + stroke("M10 34Q12 16 26 10M18 44Q20 32 26 26", "a", 3.6),
	pendulum:
		paper("k") + shape("M50 -4L112 78V112H-12V78Z", "a") + at(50, -6, stroke("M0 0V52", "k", 2) + bulb(0, 50, 0.95, "k", "k"), 1, 25) + at(50, -6, stroke("M0 0V52", "k", 2) + bulb(0, 50, 0.95, "k", "k")) +
		at(50, -6, disc(0, 77, 23, "p") + stroke("M0 0V52", "p", 3) + bulb(0, 50, 1.02, "b", "k"), 1, -25) + stroke("M22 97Q50 108 78 97", "p", 3.6) + shape("M16 93L28 93L21 103ZM84 93L72 93L79 103Z", "p"),
} satisfies Record<keyof (typeof CATALOGUE)["garage"], string>;
