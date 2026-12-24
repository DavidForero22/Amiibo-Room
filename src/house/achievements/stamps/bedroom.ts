import type { CATALOGUE } from "../catalogue";
import { at, cushion, disc, figure, moon, oval, paper, rays, rect, shape, star, stroke, times, word, type Ink } from "./ink";

const cartridge = (ink: Ink) => shape("M-9 -12H9V9H6V12H-6V9H-9Z", ink) + rect(-6, -8, 12, 11, "p", 1);
const strangeFace = (ink: Ink) => shape("M0 30C-13 26 -30 6 -28 -11C-26 -34 26 -34 28 -11C30 6 13 26 0 30Z", ink);

export const bedroom = {
	lastGame:
		paper("a") + rays(50, 40, "b", 14) + stroke("M50 14L36 2M50 14L64 2", "k", 3) + rect(12, 12, 76, 56, "k", 7) + rect(18, 18, 54, 44, "p", 6) +
		times(4, (i) => rect(20 + i * 13, 21, 13, 38, (["b", "a", "k", "b"] as const)[i])) + disc(80, 28, 3.4, "b") + disc(80, 40, 3.4, "b") + rect(24, 68, 8, 5, "k") + rect(68, 68, 8, 5, "k") + rect(0, 73, 100, 39, "k") +
		times(4, (i) => at(16 + i * 22.7, 91, cartridge(i % 2 ? "a" : "b"), 1, [-6, 4, -3, 7][i])),
	cushionFort:
		paper("k") + moon(18, 20, 9, "b") + star(84, 40, 3.6, "p") + star(34, 12, 2.8, "p") + cushion(50, 92, 82, 22, "a", "p") + cushion(50, 71, 70, 20, "b", "k") + cushion(50, 51, 58, 19, "p", "a") +
		rect(49, 8, 3, 34, "p") + shape("M52 9H78L71 17L78 25H52Z", "a") + rect(0, 104, 100, 8, "b"),
	pyjamaParty:
		paper("a") + moon(16, 18, 10, "b") + word(76, 26, 22, "Z", "p") + word(62, 18, 14, "z", "p") + word(90, 14, 12, "z", "p") + rect(6, 40, 88, 30, "k", 8) +
		times(3, (i) => cushion(21 + i * 29, 58, 27, 17, "p", "p") + figure(20 + i * 28, 94, 1.08, { body: "b", face: i === 1 ? "b" : "p", hat: "night", trim: i === 1 ? "a" : "b", isAsleep: true, base: null, line: "k" })) +
		shape("M4 72Q50 66 96 72V112H4Z", "b") + shape("M4 72Q50 66 96 72V80Q50 74 4 80Z", "p") + times(3, (i) => star(22 + i * 28, 96, 6.5, "k")),
	unknownSignal:
		paper("k") + times(14, (i) => rect(0, 3 + i * 8, 100, 3, "a")) + disc(50, 54, 47, "k") + at(50, 56, strangeFace("p"), 1.52) + at(50, 56, strangeFace("k"), 1.34) +
		stroke("M43 101Q42 108 30 116M57 101Q58 108 70 116", "p", 5) + at(33, 50, oval(0, 0, 9, 15, "b"), 1, -28) + at(67, 50, oval(0, 0, 9, 15, "b"), 1, 28) + oval(50, 81, 5, 4, "b"),
} satisfies Record<keyof (typeof CATALOGUE)["bedroom"], string>;
