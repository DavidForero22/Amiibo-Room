import type { CATALOGUE } from "../catalogue";
import {
	at, disc, drop, figure, moon, oval, paper, rays, rect, shape, star, steam, stroke, tiles, times, toast, wave, type Ink,
} from "./ink";

const toaster = (ink: Ink, slot: Ink) =>
	rect(-32, -34, 64, 34, ink, 10) + rect(-24, -35, 48, 5, slot, 2) + rect(32, -24, 7, 5, slot, 2) + disc(20, -10, 3.4, slot) + rect(-26, -1, 10, 5, slot) + rect(16, -1, 10, 5, slot);

const kettle = (ink: Ink, line: Ink) =>
	stroke("M-15 -30C-14 -52 14 -52 15 -30", line, 4.5) + shape("M20 -20L36 -32L39 -27L24 -6Z", ink) + shape("M-19 -30H19C24 -20 25 -8 24 0H-24C-25 -8 -24 -20 -19 -30Z", ink) + disc(0, -32, 3.6, line) + rect(-22, -6, 44, 3, line);

const snow = (x: number, y: number, size: number, ink: Ink) =>
	at(x, y, stroke("M0 -10V10M-8.7 -5L8.7 5M-8.7 5L8.7 -5M-3 -8L0 -5L3 -8M-3 8L0 5L3 8", ink, 2.4), size);

export const kitchen = {
	surpriseBreakfast:
		paper("b") + rays(50, 60, "p", 14) + tiles(96, 2, 10, "k") + figure(50, 82, 1.55, { body: "a", hat: "ears", trim: "a", hasArmsUp: true, base: null }) + at(48, 96, toaster("k", "p"), 1.12),
	fullBreakfast:
		paper("a") + times(5, (i) => rect(i * 20, 0, 10, 112, "p")) + oval(50, 62, 46, 44, "k") + oval(50, 60, 44, 42, "p") + toast(28, 48, 0.95, "b", "k", -14) + toast(50, 38, 0.95, "b", "k", 4) + toast(73, 48, 0.95, "b", "k", 16) +
		disc(32, 80, 13, "b") + disc(28, 75, 2.6, "p") + shape("M31 68Q36 60 43 63Q40 69 32 69Z", "a") + rect(56, 68, 24, 24, "a", 4) + stroke("M80 73Q90 73 88 80T79 85", "a", 4) + oval(68, 69, 12, 3.4, "k"),
	rainOfBread:
		paper("a") + toast(16, 18, 0.72, "p", "k", -18) + toast(46, 13, 0.72, "b", "k", 12) + toast(80, 20, 0.72, "p", "k", 24) + toast(10, 52, 0.62, "b", "k", 20) + toast(91, 54, 0.62, "b", "k", -14) +
		stroke("M52 38V92", "k", 3) + shape("M20 66A32 32 0 0 1 84 66Q78 60 73.3 66Q68 60 62.7 66Q57 60 52 66Q46 60 41.3 66Q36 60 30.7 66Q25 60 20 66Z", "b") + stroke("M52 34V38", "k", 4) +
		figure(40, 108, 1.02, { body: "p", hat: "none" }) + rect(0, 107, 100, 5, "k"),
	astronaut:
		paper("k") + star(14, 16, 4, "p") + star(84, 58, 3.4, "p") + star(26, 46, 3, "b") + star(90, 12, 3, "b") + moon(82, 32, 9, "b") + stroke("M40 82Q42 72 46 66M50 84Q51 76 53 70M60 82Q60 74 60 68", "b", 3.6) +
		figure(50, 66, 1.18, { body: "p", face: "b", hat: "helmet", trim: "p", hasArmsUp: true, base: "a", turn: 12 }) + at(50, 112, toaster("a", "p"), 0.82),
	coldHead:
		paper("b") + tiles(98, 2, 10, "k") + rect(18, 6, 52, 98, "k", 7) + rect(23, 11, 42, 88, "p", 3) + stroke("M23 40H65", "k", 2.4) + figure(44, 97, 1.12, { body: "a", hat: "sprout", trim: "a", isScared: true }) +
		shape("M70 6L92 14V110L70 104Z", "a") + stroke("M75 40V62", "p", 3.4) + snow(34, 26, 0.85, "a") + snow(54, 27, 0.6, "a"),
	iceAge:
		paper("a") + shape("M14 30L30 14H92L84 30Z", "p") + shape("M84 30L92 14V88L84 104Z", "b") + rect(12, 30, 72, 74, "k", 2) + rect(15, 33, 66, 68, "p") +
		[[30, 66], [66, 66], [30, 98], [48, 82], [66, 98]].map(([x, y], i) => figure(x, y, 0.7, { body: i % 2 ? "k" : "a", face: "b", hat: (["ears", "none", "crown", "horns", "cap"] as const)[i], trim: i % 2 ? "k" : "a", base: null })).join("") + snow(12, 14, 0.7, "p"),
	spinningPlate:
		paper("b") + tiles(98, 2, 10, "k") + rect(4, 20, 92, 74, "k", 6) + rect(10, 27, 60, 60, "p", 4) + oval(40, 80, 25, 5.5, "a") + figure(40, 81, 1.12, { body: "a", hat: "horns", trim: "k" }) +
		stroke("M16 70A25 9 0 0 0 26 79M64 70A25 9 0 0 1 54 79", "k", 2.6) + shape("M13 66L21 68L15 74Z", "k") + rect(75, 28, 16, 10, "a", 1) + disc(83, 54, 6, "b") + rect(82, 48, 2.4, 6, "k") + disc(83, 76, 4, "p"),
	ding:
		paper("a") + rays(50, 56, "p", 10) + disc(50, 60, 40, "a") + shape("M50 24C70 24 74 42 75 66L83 80H17L25 66C26 42 30 24 50 24Z", "k") + shape("M50 29C66 29 69 46 70 68L74 75H26L30 68C31 46 34 29 50 29Z", "b") + disc(50, 20, 6, "k") +
		disc(50, 86, 8, "k") + stroke("M36 42Q34 52 34 62", "p", 4) + stroke("M12 34Q4 48 8 62M88 34Q96 48 92 62", "k", 4),
	steamHurricane:
		paper("k") + rect(0, 98, 100, 14, "a") + at(28, 100, kettle("a", "p"), 0.92) + stroke("M66 70Q90 70 90 61T70 52Q48 51 56 38", "p", 8) + stroke("M66 70Q90 70 90 61T70 52", "b", 2.4) +
		stroke("M22 34H36M14 24H30M26 14H40", "a", 3) + figure(57, 40, 1.12, { body: "b", hat: "ears", trim: "b", turn: 40, isScared: true, hasArmsUp: true, base: "p" }),
	waterLeak:
		paper("p") + door(64, 24, 26, 76) + shape("M8 16H34A14 14 0 0 1 48 30V44H36V32A4 4 0 0 0 32 28H8Z", "k") + rect(17, 4, 5, 14, "k") + rect(9, 2, 21, 6, "a", 3) + rect(0, 10, 8, 24, "k") + rect(38, 46, 8, 44, "a") + drop(26, 58, 0.8, "a") + drop(56, 64, 0.7, "a") +
		wave(86, "a") + wave(98, "k"),
	headChef:
		paper("b") + rays(50, 40, "p", 14) + disc(50, 40, 36, "b") + rect(0, 80, 100, 32, "k") + figure(50, 84, 1.42, { body: "a", hat: "chef", trim: "p", hasArmsUp: true, base: null }) + at(20, 107, toaster("a", "p"), 0.42) + at(82, 107, kettle("a", "p"), 0.52) +
		rect(35, 88, 30, 20, "a", 2) + rect(38, 91, 17, 14, "p", 1) + disc(60, 95, 1.8, "p") + disc(60, 101, 1.8, "p") + steam(12, 76, 24, "k", 3) + steam(90, 70, 24, "k", 3),
} satisfies Record<keyof (typeof CATALOGUE)["kitchen"], string>;

function door(x: number, y: number, width: number, height: number) {
	return rect(x - 4, y - 4, width + 8, height + 4, "k") + rect(x, y, width, height, "b") + rect(x + 5, y + 7, width - 10, 24, "k", 1) + rect(x + 5, y + 40, width - 10, 24, "k", 1) + disc(x + 3, y + 36, 2, "k");
}
