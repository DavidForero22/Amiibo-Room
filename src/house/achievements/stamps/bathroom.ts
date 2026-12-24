import type { CATALOGUE } from "../catalogue";
import { at, disc, drop, figure, oval, paper, rays, rect, ring, shape, steam, stroke, tiles, times, wave, type Ink } from "./ink";

const duck = (ink: Ink, beak: Ink) =>
	shape("M-24 -6C-28 -14 -26 -20 -24 -22C-20 -16 -14 -14 -4 -15C-10 -34 18 -40 20 -20C20 -14 17 -12 17 -10C24 -4 20 8 8 8H-10C-18 8 -22 2 -24 -6Z", ink) +
	shape("M18 -24L31 -21L19 -16Z", beak) + disc(10, -24, 2.4, "k") + stroke("M-14 -4Q-4 4 4 -5", beak, 2.6);

const tub = (y: number, ink: Ink, feet: Ink) =>
	shape(`M8 ${y}H92C92 ${y + 26} 84 ${y + 36} 70 ${y + 36}H30C16 ${y + 36} 8 ${y + 26} 8 ${y}Z`, ink) + rect(3, y - 5, 94, 8, feet, 4) + disc(28, y + 40, 5, feet) + disc(72, y + 40, 5, feet);

const roll = (x: number, y: number, size: number, ink: Ink, line: Ink) =>
	at(x, y, shape("M-16 -12H14V12H-16Z", ink) + oval(-16, 0, 6, 12, ink) + oval(14, 0, 6, 12, line) + oval(14, 0, 4.6, 10.4, ink) + oval(14, 0, 2.2, 4.6, line), size);

/** Seen from the front, with the middle of its foot at 0 0. */
const toilet = (ink: Ink, line: Ink) =>
	rect(-24, -72, 48, 30, ink, 4) + rect(-27, -76, 54, 7, ink, 3) + stroke("M-23 -67H23", line, 1.6) + shape("M-12 -24H12L16 0H-16Z", ink) + shape("M-26 -40H26C26 -22 16 -14 0 -14S-26 -22 -26 -40Z", ink) + rect(-28, -44, 56, 7, line, 3);

/** Heads and shoulders from behind: whoever looks in the mirror, and somebody else. */
const you = (ink: Ink) => shape("M-46 60C-44 36 -34 30 -17 25C-9 22 -9 18 -9 13C-20 4 -20 -28 0 -28S20 4 9 13C9 18 9 22 17 25C34 30 44 36 46 60Z", ink);
const shadow = (ink: Ink) => shape("M-30 74C-28 30 -24 12 -9 5C-6 3 -6 0 -7 -3C-15 -13 -12 -38 0 -38S15 -13 7 -3C6 0 6 3 9 5C24 12 28 30 30 74Z", ink);

export const bathroom = {
	duckAfloat:
		paper("a") + rays(50, 70, "p", 14) + disc(50, 60, 34, "a") + at(48, 72, duck("b", "k"), 1.45) + wave(82, "k") + wave(93, "p") + wave(103, "k") + ring(16, 18, 6, "k", 2.6) + ring(30, 10, 3.4, "k", 2.2) + ring(89, 14, 5, "k", 2.4),
	jacuzzi:
		paper("k") + times(3, (i) => steam(24 + i * 26, 34, 30, "a", 4)) + [18, 39, 61, 82].map((x, i) => figure(x, 80, 0.98, { body: i % 2 ? "b" : "a", hat: (["ears", "bun", "none", "crown"] as const)[i], trim: i % 2 ? "b" : "a", base: null })).join("") +
		times(9, (i) => disc(8 + i * 10.5, 64 + (i % 2) * 2, 6.5, "p")) + tub(68, "a", "b"),
	driftingBoat:
		paper("b") + rays(50, 80, "p", 14) + stroke("M50 72V10", "k", 3) + shape("M53 12C78 20 82 38 78 52H53Z", "a") + shape("M47 20C32 28 26 40 26 52H47Z", "k") + figure(35, 72, 0.98, { body: "a", hat: "cap", trim: "k", base: null }) + roll(50, 80, 1.7, "p", "k") + wave(90, "a", 5) + wave(102, "k"),
	brave:
		paper("a") + rays(50, 40, "k", 14) + at(50, 108, toilet("p", "k"), 0.86) + figure(50, 44, 0.8, { body: "b", hat: "horns", trim: "b", hasArmsUp: true, base: "k" }) + stroke("M84 0V34", "p", 2.4) + rect(80, 34, 8, 13, "b", 3) + stroke("M10 80Q18 72 22 82M90 80Q82 72 78 82", "p", 3) + rect(0, 106, 100, 6, "k"),
	paperAtHand:
		paper("b") + tiles(0, 4, 12.5, "p") + rect(0, 50, 100, 62, "b") + rect(0, 48, 100, 4, "k") + at(50, 110, toilet("a", "k"), 0.98) + at(46, 55, roll(0, 0, 0.92, "p", "k") + shape("M-14 -11V22L-6 18V-11Z", "p")) + stroke("M22 40L16 34M50 33V25M76 40L82 34", "k", 3),
	sauna:
		paper("a") + rect(48, 8, 42, 48, "k", 20) + rect(52, 12, 34, 40, "p", 17) + disc(62, 27, 2.4, "a") + disc(76, 27, 2.4, "a") + stroke("M60 36Q69 45 78 36", "a", 3) + figure(30, 104, 1.5, { body: "b", hat: "bun", trim: "p", isAsleep: true }) + rect(17, 84, 26, 14, "p", 3) +
		steam(62, 104, 42, "p", 5) + steam(77, 104, 34, "p", 5) + steam(91, 104, 42, "p", 5) + steam(8, 50, 38, "p", 4) + drop(46, 72, 0.5, "k"),
	onYourRight:
		paper("a") + rect(0, 88, 100, 24, "k") + at(70, 50, shadow("p"), 1.24) + at(70, 50, shadow("k"), 1.16) + at(30, 82, you("p"), 1.08) + at(30, 84, you("b")) + disc(16, 17, 10, "b") + disc(11, 13, 9, "a"),
} satisfies Record<keyof (typeof CATALOGUE)["bathroom"], string>;
