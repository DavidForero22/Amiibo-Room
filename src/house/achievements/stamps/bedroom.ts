import type { CATALOGUE } from "../catalogue";
import { at, cushion, disc, figure, moon, paper, rect, ring, shape, star, stroke, times, word, type Ink } from "./ink";

const telescope = (tube: Ink, line: Ink) =>
	stroke("M0 0L-14 38M0 0L14 38M0 0V36", line, 4) + at(0, -4, rect(-28, -7, 34, 14, tube, 1) + rect(6, -9, 24, 18, tube, 1) + rect(28, -11, 6, 22, line, 1) + rect(-34, -4, 8, 8, line, 1) + rect(4, -9, 3.5, 18, line), 1, -34);

const saturn = (x: number, y: number, size: number, ink: Ink, ringInk: Ink) =>
	at(x, y, disc(0, 0, 9, ink) + `<ellipse rx="16" ry="4.5" fill="none" stroke="var(--${ringInk})" stroke-width="2.6"/>` + shape("M-9 0A9 9 0 0 1 9 0Z", ink), size, -18);

/** Stars joined by their lines, one after another. */
const constellation = (points: readonly (readonly [number, number])[], line: Ink, light: Ink, radius = 5) =>
	stroke(`M${points.map((point) => point.join(" ")).join("L")}`, line, 1.8) + points.map(([x, y], i) => star(x, y, i % 2 ? radius * 0.8 : radius, light)).join("");

export const bedroom = {
	cushionFort:
		paper("k") + moon(18, 20, 9, "b") + star(84, 40, 3.6, "p") + star(34, 12, 2.8, "p") + cushion(50, 92, 82, 22, "a", "p") + cushion(50, 71, 70, 20, "b", "k") + cushion(50, 51, 58, 19, "p", "a") +
		rect(49, 8, 3, 34, "p") + shape("M52 9H78L71 17L78 25H52Z", "a") + rect(0, 104, 100, 8, "b"),
	pyjamaParty:
		paper("a") + moon(16, 18, 10, "b") + word(76, 26, 22, "Z", "p") + word(62, 18, 14, "z", "p") + word(90, 14, 12, "z", "p") + rect(6, 40, 88, 30, "k", 8) +
		times(3, (i) => cushion(21 + i * 29, 58, 27, 17, "p", "p") + figure(20 + i * 28, 94, 1.08, { body: "b", face: i === 1 ? "b" : "p", hat: "night", trim: i === 1 ? "a" : "b", isAsleep: true, base: null, line: "k" })) +
		shape("M4 72Q50 66 96 72V112H4Z", "b") + shape("M4 72Q50 66 96 72V80Q50 74 4 80Z", "p") + times(3, (i) => star(22 + i * 28, 96, 6.5, "k")),
	astronomer:
		paper("k") + shape("M54 50L70 -10H112V20Z", "a") + at(46, 66, telescope("b", "p"), 1.12) + moon(84, 22, 9, "b") + saturn(26, 24, 0.95, "b", "p") + disc(56, 14, 6, "p") + star(12, 50, 3, "p") + star(90, 58, 3, "p") + star(40, 42, 2.4, "p") + rect(0, 106, 100, 6, "p"),
	halfSky:
		paper("k") + disc(50, 56, 47, "b") + disc(50, 56, 43, "k") + shape("M50 13A43 43 0 0 0 50 99Z", "a") + stroke("M20 40L32 52L26 68L40 76", "p", 1.8) +
		[[20, 40, 3.5], [32, 52, 2.8], [26, 68, 3.5], [40, 76, 2.8], [38, 30, 2], [16, 58, 1.8]].map(([x, y, radius]) => disc(x, y, radius, "p")).join("") + disc(37, 92, 4, "b") +
		word(68, 46, 17, "?", "b") + word(78, 72, 12, "?", "b") + word(62, 86, 14, "?", "b") + stroke("M50 9V103", "p", 2),
	wholeSky:
		paper("a") + disc(50, 56, 47, "b") + disc(50, 56, 44, "k") + ring(50, 56, 30, "a", 1.4) + ring(50, 56, 15, "a", 1.4) + times(12, (i) => at(50, 56, stroke("M0 -40V-44", "b", 2), 1, i * 30)) + moon(50, 56, 9, "b") + saturn(30, 38, 0.62, "p", "b") + disc(74, 50, 4, "b") + disc(60, 82, 3.4, "a") +
		constellation([[40, 22], [52, 28], [64, 22], [72, 32]], "a", "p", 3.6) + constellation([[16, 58], [24, 68], [22, 80], [34, 86], [40, 78]], "a", "p", 3.6) + constellation([[84, 62], [76, 72], [80, 80]], "a", "p", 3.6) + [[6, 8], [94, 8], [6, 105], [94, 105]].map(([x, y]) => star(x, y, 5.5, "b")).join(""),
} satisfies Record<keyof (typeof CATALOGUE)["bedroom"], string>;
