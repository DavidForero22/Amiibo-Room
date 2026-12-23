import type { CATALOGUE } from "../catalogue";
import { at, disc, figure, moon, paper, parcel, rays, rect, shape, sparkle, star, stroke, times, word } from "./ink";

const van =
	rect(-34, -34, 40, 34, "p", 2) + shape("M8 -26H22L32 -13V0H8Z", "b") + shape("M12 -22H20L27 -13H12Z", "k") + rect(-34, -4, 66, 5, "k") +
	disc(-20, 2, 8, "k") + disc(18, 2, 8, "k") + disc(-20, 2, 3.4, "p") + disc(18, 2, 3.4, "p");

export const outside = {
	urgentMail:
		paper("a") + stroke("M4 40H20M0 58H16M6 76H20", "p", 4) + shape("M30 40C12 34 8 18 12 8C22 10 26 14 42 34ZM70 40C88 34 92 18 88 8C78 10 74 14 58 34Z", "p") +
		stroke("M18 16L34 34M82 16L66 34", "a", 2) + parcel(24, 36, 54, 52, "b", "k") + rect(58, 42, 15, 17, "p", 1) + star(65.5, 51, 6, "a") + stroke("M34 100H72", "k", 4) + sparkle(88, 60, 6, "p"),
	sawTheVan:
		paper("k") + moon(80, 20, 11, "b") + star(14, 14, 3.5, "p") + star(38, 22, 3, "p") + star(56, 12, 2.6, "p") + rect(0, 84, 100, 28, "a") + stroke("M4 100H20M34 100H50M64 100H80", "p", 3) +
		shape("M80 64L104 54V88L80 74Z", "b") + at(46, 82, van, 1.12) + at(24, 62, parcel(-9, -9, 18, 18, "a", "k")),
	regularCustomer:
		paper("b") + rays(50, 100, "p", 14) + parcel(14, 72, 46, 32, "a", "k") + parcel(20, 44, 38, 28, "k", "b") + parcel(27, 20, 28, 24, "a", "p") + parcel(62, 80, 30, 24, "k", "b") +
		star(74, 42, 23, "k", 12, 0.82) + word(74, 49.5, 21, "50", "p"),
	flagUp:
		paper("p") + rect(0, 92, 100, 20, "b") + rect(40, 62, 10, 44, "k") + shape("M14 68V42A18 18 0 0 1 32 24H64A18 18 0 0 1 82 42V68Z", "a") + shape("M14 68V42A18 18 0 0 1 50 42V68Z", "k") + rect(20, 42, 24, 5, "p", 2) +
		rect(66, 12, 5, 42, "k") + shape("M71 12H94L87 21L94 30H71Z", "b") + disc(68.5, 53, 4, "p") + stroke("M58 14Q50 6 42 10M56 22Q48 16 42 18", "k", 2.6),
	firstShot:
		paper("a") + times(7, (row) => stroke(`M0 ${row * 16}H100`, "k", 1)) + rect(20, 8, 60, 66, "k", 1) + rect(25, 13, 50, 56, "b") + rect(47.5, 13, 5, 56, "k") + rect(25, 38, 50, 5, "k") +
		star(54, 46, 25, "p", 9, 0.5) + disc(54, 46, 15, "k") + disc(54, 46, 13, "p") + shape("M54 40L60 44.5L57.7 51.5H50.3L48 44.5Z", "k") + stroke("M54 40V33M60 44.5L66.5 42M57.7 51.5L62 57M50.3 51.5L46 57M48 44.5L41.5 42", "k", 2) +
		stroke("M12 106Q22 84 36 70M28 108Q36 92 46 78", "p", 3) + rect(14, 74, 72, 6, "k"),
	everyoneHome:
		paper("k") + rays(50, 70, "a", 14) + star(12, 12, 4, "p") + star(88, 16, 4, "p") + rect(66, 12, 9, 24, "p") + shape("M50 8L96 46H4Z", "p") + rect(12, 44, 76, 60, "a") +
		[[20, 52], [43, 52], [66, 52], [20, 78], [66, 78]].map(([x, y]) => rect(x - 1.5, y - 1.5, 17, 19, "k") + rect(x, y, 14, 16, "b") + rect(x + 6, y, 2, 16, "k")).join("") +
		rect(42, 78, 16, 26, "k") + rect(44.5, 81, 11, 23, "p") + disc(50, 31, 6, "b") + rect(0, 103, 100, 9, "k"),
	notOutside:
		paper("a") + times(5, (row) => times(6, (i) => stroke(`M${6 + i * 18 - row * 3} ${6 + row * 20}l-3 9`, "p", 2))) + rect(0, 96, 100, 16, "k") +
		figure(40, 102, 1.4, { body: "b", hat: "bun", trim: "k", base: "p" }) + at(76, 50, rect(-2.5, 0, 5, 54, "k") + disc(0, 0, 20, "p") + disc(0, 0, 13, "k") + rect(-13, -4, 26, 8, "p")) + stroke("M12 104H26", "a", 3),
} satisfies Record<keyof (typeof CATALOGUE)["outside"], string>;
