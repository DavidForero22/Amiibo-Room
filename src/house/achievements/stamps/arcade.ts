import type { CATALOGUE } from "../catalogue";
import { at, disc, figure, moon, note, notes, paper, rays, rect, ring, shape, star, stroke, times, word, type Ink } from "./ink";

/** An arcade machine, with the middle of its foot at 0 0. */
const machine = (body: Ink, line: Ink, sign: Ink, screen: Ink) =>
	shape("M-27 0V-40L-23 -48V-88H23V-48L27 -40V0Z", line) + rect(-20, -85, 40, 13, sign, 1) + rect(-19, -69, 38, 27, screen, 2) + shape("M-23 -38H23L24 -31H-24Z", body) + rect(-23, -27, 46, 24, body) + disc(-12, -35, 2.8, sign) + disc(6, -35, 2, sign) + disc(13, -35, 2, sign) + rect(-5, -20, 10, 10, line, 1);

/** A player of the table football, hung from its bar. */
const player = (x: number, y: number, size: number, ink: Ink, line: Ink) =>
	at(x, y, disc(0, -13, 6.5, ink) + shape("M-7 -6H7L6 12H8V20H-8V12H-6Z", ink) + rect(-7, -1.5, 14, 3, line), size);

export const arcade = {
	firstToken:
		paper("k") + rays(38, 48, "a", 16) + rect(64, 0, 36, 112, "b") + rect(74, 22, 16, 56, "k", 4) + rect(80, 28, 4, 44, "p", 1) + disc(42, 50, 28, "k") + disc(42, 50, 25, "p") + ring(42, 50, 19.5, "a", 2.4) + star(42, 50, 13, "a") + stroke("M4 36H12M2 50H10M4 64H12", "p", 3) + word(82, 98, 14, "1", "k"),
	hopper:
		paper("a") + moon(82, 18, 10, "p") + shape("M0 112V78H30V112ZM66 112V66H100V112Z", "k") + rect(-2, 74, 34, 6, "b") + rect(64, 62, 38, 6, "b") + rect(8, 88, 6, 7, "b") + rect(18, 88, 6, 7, "b") + rect(74, 78, 6, 7, "b") + rect(86, 78, 6, 7, "b") +
		times(6, (i) => disc(14 + i * 6, 60 - i * 9 + i * i * 0.5, 1.6, "p")) + figure(52, 58, 1.02, { body: "p", hat: "ears", trim: "p", turn: 14, hasArmsUp: true }) + word(26, 24, 17, "100", "p"),
	rooftopKing:
		paper("b") + rays(50, 50, "p", 16) + shape("M50 62L104 100V112H-4V100Z", "a") + stroke("M50 62L104 100M50 62L-4 100", "k", 6) + rect(74, 66, 12, 22, "k") + figure(50, 69, 1.28, { body: "k", face: "p", hat: "crown", trim: "a", base: "a" }) + word(50, 105, 17, "500", "p"),
	goliath:
		paper("k") + rays(50, 34, "a", 16) + shape("M4 112V84H34V66H66V84H96V112Z", "p") + rect(34, 66, 32, 5, "b") + rect(4, 84, 30, 4, "a") + rect(66, 84, 30, 4, "a") + word(50, 104, 21, "2000", "k") + stroke("M22 100L78 95", "a", 4) +
		figure(50, 65, 1.25, { body: "b", face: "p", hat: "crown", trim: "p", hasArmsUp: true, base: null }) + figure(70, 46, 0.72, { body: "p", hat: "cap", trim: "a", turn: 108, isScared: true, hasArmsUp: true, base: null }) + star(16, 66, 6, "b") + star(14, 22, 4, "p") + star(88, 16, 4, "p"),
	outOfService:
		paper("b") + rays(50, 48, "p", 12) + at(50, 108, machine("a", "k", "p", "b"), 1.1) + stroke("M36 40L46 46L42 52L52 58M62 36L56 44L64 52", "k", 2.6) + at(50, 72, rect(-42, -10, 84, 20, "k", 2) + rect(-40, -8, 80, 16, "p", 1) + times(8, (i) => shape(`M${-40 + i * 10.5} 8l6 -16h5l-6 16Z`, i % 2 ? "a" : "k")), 1, -12),
	goal:
		paper("a") + times(7, (i) => stroke(`M${14 + i * 12} 18V76M14 ${20 + i * 10}H86`, "p", 1.4)) + stroke("M12 82V16H88V82", "k", 6) + rect(0, 82, 100, 30, "b") + rect(0, 92, 100, 3, "p") + star(50, 52, 25, "k", 10, 0.66) + disc(50, 52, 15, "p") + shape("M50 45L56.5 50L54 57.5H46L43.5 50Z", "k"),
	humanGoalkeeper:
		paper("b") + rect(0, 84, 100, 28, "a") + stroke("M0 98H100", "p", 2) + rect(0, 40, 100, 6, "k") + player(14, 43, 1.25, "p", "k") + player(86, 43, 1.25, "p", "k") + figure(50, 76, 1.42, { body: "a", hat: "cap", trim: "k", hasArmsUp: true, line: "k" }) + disc(68, 94, 8, "p") + ring(68, 94, 8, "k", 2.2),
	fullJukebox:
		paper("a") + rays(50, 50, "k", 14) + shape("M14 108V42A36 36 0 0 1 86 42V108Z", "k") + shape("M19 104V42A31 31 0 0 1 81 42V104Z", "b") + shape("M27 62V42A23 23 0 0 1 73 42V62Z", "k") + disc(50, 42, 14, "p") + disc(50, 42, 5, "a") + disc(50, 42, 1.4, "k") + rect(27, 66, 46, 7, "p", 1) + times(3, (i) => rect(29 + i * 15, 77, 12, 5, (["a", "k", "a"] as const)[i], 1)) + rect(30, 86, 40, 18, "k", 2) + times(5, (i) => rect(33 + i * 7.5, 89, 3.4, 12, "a")),
	soundtrack:
		paper("b") + rays(36, 60, "p", 12) + at(34, 108, machine("a", "k", "p", "b"), 1.02) + notes(76, 32, 1.35, "k") + note(82, 72, 1.25, "a") + star(34, 53, 7, "p"),
} satisfies Record<keyof (typeof CATALOGUE)["arcade"], string>;
