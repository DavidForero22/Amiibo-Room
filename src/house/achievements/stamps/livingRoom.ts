import type { CATALOGUE } from "../catalogue";
import {
	at, cushion, disc, figure, flame, notes, note, oval, paper, rays, record, rect, shape, sparkle, steam, stroke, tiles, times, type Hat,
	type Ink,
} from "./ink";

const HATS: Hat[] = ["ears", "crown", "none", "sprout", "horns", "cap", "bun", "hood"];

const mantel = (stone: Ink, line: Ink) =>
	rect(6, 46, 88, 9, line, 1) + rect(12, 55, 76, 57, stone) + times(4, (row) => stroke(`M12 ${67 + row * 13}H88`, line, 1.6)) + shape("M26 112V84A24 22 0 0 1 74 84V112Z", line);

const tapeOf = (ink: Ink) => rect(-10, -13, 20, 26, ink, 2) + rect(-7, -10, 14, 9, "p", 1) + disc(-4, 6, 3, "k") + disc(4, 6, 3, "k");
const strangeFace = (ink: Ink) => shape("M0 30C-13 26 -30 6 -28 -11C-26 -34 26 -34 28 -11C30 6 13 26 0 30Z", ink);

export const livingRoom = {
	waltz:
		paper("b") + rays(50, 56, "p", 18) + record(50, 56, 47, "k", "a") + disc(50, 56, 32, "a") + shape("M20 68H80A32 32 0 0 1 20 68Z", "b") +
		figure(37, 80, 1.12, { body: "k", hat: "none", turn: -6, base: null }) + figure(63, 80, 1.12, { body: "p", hat: "bun", trim: "k", turn: 6, base: null }) + stroke("M41 61H59", "b", 4.4),
	musicLover:
		paper("k") + record(30, 34, 26, "a", "p") + record(70, 50, 26, "b", "k") + record(36, 78, 28, "p", "a") + notes(80, 92, 1.1, "b") + note(74, 14, 0.9, "p"),
	humanRecord:
		paper("a") + rays(50, 40, "b", 12) + rect(6, 72, 88, 32, "k", 4) + rect(12, 104, 10, 6, "k") + rect(78, 104, 10, 6, "k") + at(44, 71, `<g transform="scale(1 .32)">${record(0, 0, 36, "p", "a")}</g>`) + figure(44, 72, 1.25, { body: "p", hat: "horns", trim: "k", hasArmsUp: true }) + stroke("M88 58V72M88 58L70 68", "k", 4) + disc(88, 56, 4.5, "p") + disc(24, 90, 5, "b") + rect(40, 87, 44, 5, "a", 2),
	danceFloor:
		paper("k") + rays(50, 22, "a", 12) + stroke("M50 0V10", "p", 2.4) + disc(50, 23, 14, "p") + stroke("M37 18H63M36.5 25H63.5M41 32H59M50 9V37M43 11Q38 23 43 35M57 11Q62 23 57 35", "k", 1.4) + tiles(90, 2, 11, "a") +
		times(8, (i) => figure(15 + (i % 4) * 23 + (i > 3 ? 0 : 1), i > 3 ? 106 : 80, 0.8, { body: i % 2 ? "b" : "p", face: i % 2 ? "p" : "b", hat: HATS[i], trim: i % 2 ? "b" : "p", hasArmsUp: i % 3 === 0, base: null })),
	springs:
		paper("b") + rays(50, 112, "p", 14) + rect(12, 78, 76, 28, "a", 6) + rect(4, 72, 16, 36, "k", 7) + rect(80, 72, 16, 36, "k", 7) + times(3, (i) => stroke(`M${26 + i * 24} 80l-6 -4l12 -4l-12 -4l12 -4l-12 -4l6 -3`, "k", 2.6)) +
		figure(24, 50, 0.92, { body: "a", hat: "ears", trim: "a", turn: -16, hasArmsUp: true }) + figure(50, 42, 0.92, { body: "k", hat: "none", hasArmsUp: true, base: "a" }) + figure(77, 50, 0.92, { body: "a", hat: "crown", trim: "a", turn: 16, hasArmsUp: true }),
	hearthWarmth:
		paper("a") + mantel("p", "k") + flame(50, 112, 0.78, "b", "p") + figure(23, 47, 0.94, { body: "b", hat: "cap", trim: "k" }) + figure(50, 47, 0.94, { body: "p", hat: "sprout", trim: "b" }) + figure(77, 47, 0.94, { body: "b", hat: "horns", trim: "k" }),
	tooClose:
		paper("k") + rays(50, 80, "a", 14) + flame(72, 56, 1.25, "a", "b") + flame(50, 52, 0.8, "b", "p") + cushion(48, 76, 74, 46, "p", "k") + shape("M62 54Q72 50 86 53Q81 64 81 74Q76 66 72 72Q68 62 62 54Z", "k") +
		stroke("M22 64Q28 66 30 72M20 92Q28 90 30 84M74 96Q68 92 66 86", "b", 2.6) + steam(24, 46, 34, "p", 3.6) + sparkle(90, 16, 6, "b") + sparkle(44, 12, 5, "b"),
	movieNight:
		paper("a") + rays(50, 40, "b", 14) + stroke("M50 14L36 2M50 14L64 2", "k", 3) + rect(10, 11, 80, 60, "k", 7) + rect(16, 17, 60, 48, "p", 7) +
		oval(42, 60, 21, 9, "a") + shape("M20 52L30 58L24 65Z", "a") + disc(50, 41, 14, "a") + shape("M61 37Q70 36 75 41Q69 46 61 45Z", "b") + disc(54, 37, 2.6, "k") + rect(16, 65, 60, 6, "k") +
		disc(83, 26, 3.4, "b") + disc(83, 38, 3.4, "p") + rect(0, 76, 100, 36, "k") + times(4, (i) => at(15 + i * 23.4, 94, tapeOf((["a", "b", "b", "a"] as const)[i]), 1, [-7, 4, -3, 8][i])),
	unknownSignal:
		paper("k") + times(14, (i) => rect(0, 3 + i * 8, 100, 3, "a")) + disc(50, 54, 47, "k") + at(50, 56, strangeFace("p"), 1.52) + at(50, 56, strangeFace("k"), 1.34) +
		stroke("M43 101Q42 108 30 116M57 101Q58 108 70 116", "p", 5) + at(33, 50, oval(0, 0, 9, 15, "b"), 1, -28) + at(67, 50, oval(0, 0, 9, 15, "b"), 1, 28) + oval(50, 81, 5, 4, "b"),
} satisfies Record<keyof (typeof CATALOGUE)["livingRoom"], string>;
