import type { CATALOGUE } from "../catalogue";
import { at, cloud, disc, figure, paper, rays, rect, shape, skyline, star, stroke, times, type Hat, type Ink } from "./ink";

const HATS: Hat[] = ["ears", "crown", "sprout", "horns", "bun"];

const rocket = (x: number, y: number, radius: number, ink: Ink, count = 12) =>
	times(count, (i) => at(x, y, stroke(`M0 ${-radius * 0.3}V${-radius * 0.78}`, ink, 2.6) + disc(0, -radius, 1.9, ink), 1, (i * 360) / count));

const garland = (y: number, ink: Ink, light: Ink) =>
	stroke(`M-2 ${y}Q25 ${y + 20} 50 ${y + 4}T102 ${y}`, ink, 2) + [[8, 6], [20, 10.5], [32, 10], [44, 6], [58, 1], [70, -3], [82, -4], [94, -2]].map(([x, dy]) => disc(x, y + dy + 5, 4, light)).join("");

export const roof = {
	summit:
		paper("a") + rays(50, 40, "b", 16) + cloud(16, 62, 0.95, "p") + cloud(86, 52, 0.85, "p") + shape("M50 58L106 104V112H-6V104Z", "k") + times(3, (row) => stroke(`M${40 - row * 14} ${76 + row * 12}q5 6 10 0${"t10 0".repeat(row * 3 + 1)}`, "a", 2)) + stroke("M66 62V8", "k", 3.4) + shape("M67 9H93L86 18L93 27H67Z", "p") + star(77, 18, 5, "a") + figure(48, 64, 1.12, { body: "p", hat: "none", hasArmsUp: true, base: "b" }),
	grandFinale:
		paper("k") + rocket(48, 38, 30, "b", 16) + disc(48, 38, 4, "p") + rocket(20, 72, 16, "a", 10) + rocket(82, 66, 17, "p", 10) + rocket(86, 18, 11, "a", 8) + rocket(12, 16, 10, "p", 8) + skyline(96, "a", "b"),
	distantSignal:
		paper("a") + stroke("M34 18Q26 30 34 42M22 10Q8 30 22 50M66 18Q74 30 66 42M78 10Q92 30 78 50", "p", 5) + stroke("M50 30V96M30 42H70M36 56H64M41 70H59", "k", 4) + disc(50, 28, 6.5, "b") + shape("M50 84L100 104V112H0V104Z", "k") + garland(86, "p", "b"),
	rooftopParty:
		paper("k") + disc(50, 50, 40, "a") + skyline(62, "k", "b") + garland(12, "p", "b") + rect(0, 104, 100, 8, "b") +
		times(5, (i) => figure(12 + i * 19, 82, 0.76, { body: i % 2 ? "b" : "p", face: i % 2 ? "p" : "b", hat: HATS[i], trim: i % 2 ? "b" : "p", base: null })) + times(5, (i) => figure(12 + i * 19, 106, 0.9, { body: i % 2 ? "p" : "a", face: i % 2 ? "b" : "p", hat: HATS[(i + 2) % 5], trim: i % 2 ? "p" : "a", hasArmsUp: i % 2 === 0, base: "k" })),
	winglessBird:
		paper("b") + rays(100, 0, "p", 14) + shape("M0 24L42 50V60H34V112H0Z", "a") + stroke("M0 24L42 50", "k", 6) + rect(8, 66, 14, 18, "k", 1) + rect(10.5, 68.5, 9, 13, "b") +
		figure(74, 42, 1.3, { body: "a", hat: "sprout", trim: "a", hasArmsUp: true, turn: 164, isScared: true }) + stroke("M62 28V10M75 24V4M88 28V12", "k", 3.4) +
		shape("M44 26Q50 20 54 25Q59 20 65 26Q58 24 54 30Q50 24 44 26Z", "k") + rect(0, 104, 100, 8, "k") + star(70, 104, 9, "k", 8, 0.5),
} satisfies Record<keyof (typeof CATALOGUE)["roof"], string>;
