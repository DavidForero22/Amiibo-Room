import type { CATALOGUE } from "../catalogue";
import {
	at, bolt, bulb, disc, door, figure, flipped, hand, head, heart, note, oval, paper, rays, rect, shape, sparkle, star, stroke,
	times, word,
} from "./ink";

export const house = {
	firstContact:
		paper("a") + rays(66, 64, "b", 14) + disc(66, 64, 36, "a") + figure(68, 107, 1.72, { body: "p", hat: "ears", trim: "p" }) +
		hand(49, 82, 0.85, "p", "k", "k", -8) + rect(6, 9, 46, 21, "k", 4) + shape("M36 29H48L54 39Z", "k") + times(3, (i) => disc(17 + i * 12, 19.5, 3, "p")),
	pyramid:
		paper("a") + disc(76, 26, 13, "b") + shape("M50 12L104 104H-4Z", "b") + shape("M50 12L104 104H62Z", "p") + rect(0, 103, 100, 9, "k") +
		[0, 1, 2, 3].map((i) => figure(50, 104 - i * 22, 0.56, { body: i % 2 ? "k" : "a", base: i % 2 ? "a" : "k", hat: i === 3 ? "sprout" : "none", trim: "k" })).join(""),
	nothingHappened:
		paper("p") + rect(0, 88, 100, 24, "a") + at(80, 27, rect(-14, -11, 28, 22, "k", 1) + rect(-10, -7, 20, 14, "b"), 1, 14) + stroke("M80 6V14", "k", 2) +
		shape("M52 104Q54 90 72 90T94 104Z", "b") + stroke("M50 104H97", "k", 4) + figure(28, 104, 1.45, { body: "k", face: "b", hat: "cap", trim: "a" }) +
		stroke("M38 78L52 70", "k", 6.5) + stroke("M50 40L57 96", "a", 3.4) + shape("M49 88L65 86L69 101L51 104Z", "k") + note(44, 26, 0.9, "k") + note(14, 22, 0.75, "a"),
	movingDay:
		paper("b") + shape("M100 34L74 14L52 34V96H100Z", "p") + door(66, 52, 20, 44, "a", "k", "b") + rect(0, 96, 100, 16, "k") +
		figure(28, 92, 1.15, { body: "a", hat: "sprout", trim: "k", hasArmsUp: true }) + shape("M6 64H50L47 98H9Z", "k") + shape("M9 67H47L44.5 95H11.5Z", "a") +
		rect(24, 67, 8, 28, "p") + disc(16, 100, 5, "p") + disc(40, 100, 5, "p"),
	nomad:
		paper("a") + times(5, (i) => at(10 + i * 20, 24, rect(-7, -16, 14, 26, "k", 1) + rect(-5, -14, 10, 22, "b") + disc(3, -2, 1.2, "k"))) +
		shape("M0 78Q50 58 100 78V112H0Z", "p") + stroke("M22 92L74 52", "k", 3.4) + figure(42, 106, 1.4, { body: "k", face: "p", hat: "bun", trim: "b" }) +
		disc(77, 56, 13, "b") + shape("M71 47L74 36L79 43L85 37L84 48Z", "b") + disc(72, 53, 2.2, "a") + disc(82, 57, 2.2, "a") + disc(75, 62, 2.2, "a"),
	fullHouse:
		paper("k") + times(30, (i) => {
			const row = Math.floor(i / 6);
			const inks = (["p", "b", "a"] as const)[(i + row) % 3];
			return head(10 + (i % 6) * 16, 17 + row * 20.5, 0.8, inks, (["ears", "none", "sprout"] as const)[(i * 2 + row) % 3], inks);
		}),
	bigFamily:
		paper("b") + rect(5, 5, 90, 102, "k", 2) + rect(10, 10, 80, 92, "p") +
		[[4, 42, 18.5], [3, 71, 22], [3, 100, 22]].map(([count, y, gap]) =>
			times(count, (i) => {
				const x = 50 + (i - (count - 1) / 2) * gap;
				const body = (i + count) % 2 ? "k" : "a";
				return figure(x, y, 0.66, { body, face: "b", hat: "ears", trim: body, base: null }) + star(x, y - 8.5, 4, "p");
			})).join(""),
	mirrorMirror:
		paper("a") + rect(50, 0, 50, 112, "k") + oval(75, 56, 23, 44, "b") + oval(75, 56, 19, 40, "p") + figure(26, 98, 1.35, { body: "b", hat: "crown", trim: "b" }) +
		flipped(75, figure(75, 90, 1.05, { body: "a", face: "b", hat: "crown", trim: "a" })) + sparkle(88, 14, 7, "b") + sparkle(12, 18, 6, "p"),
	electrician:
		paper("b") + rays(50, 56, "p", 10) + rect(20, 12, 60, 88, "k", 8) + rect(25, 17, 50, 78, "p", 5) + rect(36, 32, 28, 48, "k", 4) + rect(39, 35, 22, 24, "a", 2) +
		disc(50, 24, 2, "k") + disc(50, 88, 2, "k") + bolt(50, 47, 0.7, "p") + bolt(12, 30, 0.8, "a") + bolt(88, 78, 0.8, "a"),
	letThereBeLight:
		paper("k") + rays(50, 60, "a", 16) + disc(50, 66, 36, "k") + bulb(50, 8, 1.75, "b", "p") + shape("M31 74L50 57L69 74V88H31Z", "k") +
		[[36, 76], [46, 76], [56, 76]].map(([x, y]) => rect(x, y, 7, 7, "b")).join("") + rect(47, 66, 6, 6, "b") + rect(46, 0, 8, 6, "p"),
	knockKnock:
		paper("a") + rect(18, 4, 64, 108, "k") + rect(24, 10, 52, 102, "b") + rect(31, 17, 38, 34, "k", 2) + rect(33, 19, 34, 30, "b", 1) + rect(31, 84, 38, 28, "k", 2) + rect(33, 86, 34, 26, "b", 1) +
		stroke("M41 66V60A9 9 0 0 1 59 60V66", "k", 4.5) + rect(35, 64, 30, 23, "k", 3) + disc(50, 73, 3.4, "b") + rect(48.6, 73, 2.8, 8, "b") +
		hand(33, 30, 0.7, "p", "k", "k", 10) + stroke("M36 20Q41 28 37 38M43 16Q50 28 44 42", "a", 2.8),
	growingUp:
		paper("p") + rect(58, 0, 42, 112, "a") + rect(58, 0, 9, 112, "k") + times(5, (i) => rect(67, 96 - i * 18, 14, 3.4, "p") + rect(67, 87 - i * 18, 7, 2.2, "p")) +
		word(89, 32, 20, "5", "b") + figure(32, 106, 1.72, { body: "a", face: "b", hat: "none" }) + rect(20, 32, 46, 4.5, "k", 1) + star(33, 16, 9, "b"),
	houseIsYours:
		paper("a") + rays(50, 34, "b", 16) + shape("M50 4L82 30H76V58H24V30H18Z", "k") + shape("M50 11L71 28V53H29V28Z", "p") + rect(44, 34, 12, 19, "k", 6) +
		rect(44, 56, 12, 50, "k", 2) + rect(54, 78, 18, 8, "k", 1) + rect(54, 92, 24, 8, "k", 1) + rect(47, 60, 3, 42, "b"),
	favouriteCorner:
		paper("b") + shape("M0 0H50V74L0 100Z", "a") + shape("M50 74L100 100V112H0V100Z", "k") + rect(22, 42, 56, 44, "p", 12) + rect(14, 60, 18, 36, "p", 7) + rect(68, 60, 18, 36, "p", 7) +
		rect(30, 74, 40, 18, "a", 5) + rect(20, 94, 6, 9, "b") + rect(74, 94, 6, 9, "b") + heart(50, 58, 1, "a") + times(7, (i) => disc(17 + i * 11, 14, 4, i % 2 ? "k" : "p")),
	nightOwl:
		paper("k") + disc(50, 44, 40, "b") + stroke("M50 10V14M84 44H80M16 44H20", "k", 3) + stroke("M50 44V22M50 44H72", "a", 4) +
		shape("M26 50C24 40 28 34 26 28C34 32 38 34 50 34S66 32 74 28C72 34 76 40 74 50V74C74 92 62 98 50 98S26 92 26 74Z", "a") +
		shape("M36 66Q50 54 64 66V80Q50 100 36 80Z", "p") + disc(39, 50, 10, "p") + disc(61, 50, 10, "p") + disc(39, 50, 4.6, "k") + disc(61, 50, 4.6, "k") + shape("M45 57H55L50 67Z", "b") +
		stroke("M43 74q3.5 4 7 0t7 0M43 82q3.5 4 7 0t7 0", "a", 2) + rect(0, 96, 100, 7, "p", 3) + stroke("M41 94V101M46 94V101M54 94V101M59 94V101", "b", 3) + star(12, 14, 4, "p") + star(90, 90, 4, "p") + star(10, 82, 3, "p"),
	twoHoursLater:
		paper("b") + rays(50, 56, "p", 14) + rect(16, 6, 68, 11, "k", 3) + rect(16, 95, 68, 11, "k", 3) + rect(21, 14, 5, 84, "k") + rect(74, 14, 5, 84, "k") +
		shape("M30 17H70V31C70 45 55 48 55 56S70 67 70 81V95H30V81C30 67 45 64 45 56S30 45 30 31Z", "k") +
		shape("M34 17H66V31C66 42 51.5 46 51.5 56S66 70 66 81V95H34V81C34 70 48.5 66 48.5 56S34 42 34 31Z", "p") +
		shape("M35.5 34H64.5C61 43 51.5 46 51.5 56H48.5C48.5 46 39 43 35.5 34Z", "a") + rect(48.9, 54, 2.2, 14, "a") + shape("M34 95V90Q50 82 66 90V95Z", "a") +
		figure(50, 90, 0.56, { body: "k", face: "b", hat: "night", trim: "a", line: "k", base: null, isAsleep: true }) + star(9, 24, 5, "a") + star(91, 84, 5, "a"),
	toyPlatinum:
		paper("a") + rays(50, 44, "b", 18) + disc(50, 44, 38, "a") +
		stroke("M29 26H17C15 42 22 52 36 54M71 26H83C85 42 78 52 64 54", "k", 9) + stroke("M29 26H17C15 42 22 52 36 54M71 26H83C85 42 78 52 64 54", "p", 4.5) +
		shape("M24 14H76C77 44 70 64 57 68V80H68V88H32V80H43V68C30 64 23 44 24 14Z", "k") + shape("M28 18H72C72 43 66 60 53 65V84H64H36H47V65C34 60 28 43 28 18Z", "p") +
		star(50, 40, 14, "a") + rect(24, 88, 52, 16, "k", 2) + rect(34, 93, 32, 6, "b", 1) + sparkle(14, 74, 7, "p") + sparkle(87, 72, 7, "p") + stroke("M34 24Q34 40 38 48", "b", 3),
} satisfies Record<keyof (typeof CATALOGUE)["house"], string>;
