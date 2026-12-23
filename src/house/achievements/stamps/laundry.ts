import type { CATALOGUE } from "../catalogue";
import { at, disc, figure, paper, rays, rect, ring, shape, steam, stroke, times, type Ink } from "./ink";

const machine = (width: number, height: number, ink: Ink, line: Ink) =>
	rect(0, 0, width, height, line, 4) + rect(3, 3, width - 6, height - 6, ink, 2) + rect(3, 15, width - 6, 2.5, line) + rect(7, 6.5, width * 0.3, 5, line, 1) + disc(width - 11, 9, 3, line);

const sock = (ink: Ink, band: Ink) => shape("M-7 -16H7V2L18 10A6.5 6.5 0 0 1 11 19L-5 9Q-7 7 -7 4Z", ink) + rect(-7, -16, 14, 5, band);

const basket = (y: number, ink: Ink, line: Ink) =>
	shape(`M18 ${y}H82L75 108H25Z`, ink) + times(4, (i) => stroke(`M${21 + i * 1.7} ${y + 11 + i * 10}H${79 - i * 1.7}`, line, 2.2)) + times(5, (i) => stroke(`M${30 + i * 10} ${y + 5}L${33 + i * 8.5} 106`, line, 2.2)) + rect(14, y - 4, 72, 9, line, 4);

const socks = (x: number, y: number, size: number, ink: Ink, band: Ink, turn: number) => at(x, y, at(-3, -2, sock(band, ink)) + sock(ink, band), size, turn);

export const laundry = {
	delicateCycle:
		paper("b") + at(10, 6, machine(80, 98, "p", "k")) + disc(50, 63, 31, "k") + disc(50, 63, 26, "a") + shape("M24.5 68Q36 58 50 68T75.5 68A26 26 0 0 1 24.5 68Z", "p") + figure(41, 81, 1, { body: "b", hat: "ears", trim: "b", turn: 28, base: null, isScared: true }) +
		ring(36, 48, 3.4, "p", 2) + ring(68, 52, 2.6, "p", 2),
	laundryDuet:
		paper("a") + rays(50, 0, "p", 12) + at(3, 26, machine(46, 80, "p", "k")) + at(51, 26, machine(46, 80, "b", "k")) +
		[26, 74].map((x, i) => disc(x, 72, 18.5, "k") + disc(x, 72, 15, i ? "p" : "a") + figure(x, 87, 0.72, { body: i ? "a" : "b", face: i ? "b" : "p", hat: i ? "crown" : "sprout", trim: i ? "a" : "b", base: null, turn: i ? -8 : 8 })).join("") + steam(66, 22, 18, "k", 3) + steam(82, 22, 18, "k", 3) + ring(18, 14, 5, "k", 2.4) + ring(32, 9, 3.4, "k", 2),
	threePointer:
		paper("a") + times(8, (i) => disc(6 + i * 6, 74 - i * 7.5 + i * i * 0.62, 1.7, "p")) + socks(66, 24, 0.95, "b", "k", 24) + socks(34, 58, 0.7, "p", "k", -20) + socks(82, 56, 0.7, "p", "k", 40) + basket(76, "k", "b"),
	hideout:
		paper("k") + basket(62, "b", "p") + shape("M18 58Q20 34 36 38Q44 24 56 32Q70 24 74 38Q84 40 82 58Z", "a") + at(24, 52, sock("p", "a"), 0.95, 24) + at(76, 30, sock("p", "b"), 0.7, -30) +
		disc(45, 48, 9, "p") + disc(64, 48, 9, "p") + disc(47, 49, 4.4, "k") + disc(66, 49, 4.4, "k") + rect(14, 58, 72, 9, "p", 4),
	perfectPressing:
		paper("p") + times(6, (i) => rect(i * 20 - 4, 0, 8, 112, "b")) + shape("M0 88H100V112H0Z", "a") + shape("M12 82C14 56 36 44 78 44L90 82Z", "k") + shape("M22 74C26 60 42 54 72 54L78 74Z", "a") + stroke("M34 44C34 26 46 22 78 24V44", "k", 8) + rect(8, 82, 86, 6, "k", 2) + disc(64, 64, 4, "p") +
		steam(12, 62, 40, "k", 4) + steam(22, 46, 32, "k", 4) + stroke("M24 100H76", "p", 3),
} satisfies Record<keyof (typeof CATALOGUE)["laundry"], string>;
