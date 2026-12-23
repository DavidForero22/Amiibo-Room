import type { CATALOGUE } from "../catalogue";
import { at, disc, figure, heart, paper, rays, rect, shape, star, stroke, wave, type Hat, type Ink } from "./ink";

/** A photo of a figure, with its middle at 0 0. */
const photo = (back: Ink, body: Ink, hat: Hat) =>
	rect(-15, -19, 30, 38, "k", 1) + rect(-14, -18, 28, 36, "p", 1) + rect(-11, -15, 22, 25, back) + figure(0, 10, 0.55, { body, hat, trim: body, base: null });

export const darkroom = {
	secretPassage:
		paper("k") + shape("M50 8H92V104H50Z", "a") + rays(72, 58, "b", 14, 60) + rect(0, 0, 100, 8, "k") + rect(92, 0, 8, 112, "k") + shape("M4 4L56 14V100L4 110Z", "p") + shape("M8 9L52 17.5V44L8 42ZM8 47L52 48V74L8 75ZM8 80L52 78V96.5L8 105Z", "k") +
		[[10, 14, 24], [18, 18, 21], [38, 21, 21], [10, 50, 23], [32, 52, 20], [42, 50, 22], [18, 82, 18], [26, 80, 19], [44, 80, 15]].map(([x, y, h], i) => rect(x, y, 6.5, h, i % 3 ? "p" : "b")).join("") + at(25, 62, rect(-4, -14, 9, 27, "a") + rect(-4, -8, 9, 3, "p"), 1.1, -20) + figure(74, 104, 1.15, { body: "k", face: "p", hat: "ears", trim: "k", base: "k" }) + rect(48, 104, 52, 8, "k"),
	firstPhoto:
		paper("a") + rays(50, 40, "b", 12) + shape("M8 78H92L84 106H16Z", "k") + rect(4, 72, 92, 8, "k", 2) + rect(12, 78, 76, 6, "b") + at(50, 50, photo("a", "k", "ears"), 1.5, -6) + rect(4, 74, 92, 6, "k", 2) + rect(12, 80, 76, 4, "p") + stroke("M88 2L64 26M96 10L68 30", "k", 4) + stroke("M24 92H76", "a", 3) + wave(130, "k"),
	familyAlbum:
		paper("a") + stroke("M-4 12Q50 30 104 12M-4 64Q50 82 104 64", "p", 2.4) + at(27, 40, photo("b", "k", "ears"), 1.02, -5) + at(74, 40, photo("a", "k", "crown"), 1.02, 4) + at(27, 91, photo("k", "a", "horns"), 1.02, 4) + at(74, 91, photo("b", "a", "bun"), 1.02, -5) + [[28, 20], [73, 20], [27, 72], [74, 72]].map(([x, y]) => rect(x - 2.5, y - 5, 5, 10, "k", 1)).join(""),
	favouritePortrait:
		paper("b") + rays(50, 52, "p", 18) + rect(16, 8, 68, 90, "k", 3) + rect(21, 13, 58, 80, "a", 2) + rect(26, 18, 48, 70, "p") + figure(50, 86, 1.45, { body: "k", face: "b", hat: "crown", trim: "a", base: null }) + heart(80, 90, 1.75, "k") + heart(80, 90, 1.35, "a"),
	backlight:
		paper("k") + shape("M42 42H58L88 98H12Z", "a") + shape("M47 42H53L66 98H34Z", "b") + rect(80, 6, 7, 94, "p") + rect(56, 22, 28, 7, "p") + shape("M34 10H66L62 30H38Z", "p") + rect(43, 30, 14, 12, "p", 1) + disc(50, 19, 5, "a") + rect(6, 98, 88, 9, "p", 2) + figure(50, 99, 0.95, { body: "k", face: "k", hat: "ears", trim: "k", line: "b", base: null }) + star(16, 20, 4, "a"),
} satisfies Record<keyof (typeof CATALOGUE)["darkroom"], string>;
