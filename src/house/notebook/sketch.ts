import type { BodySight, ConstellationSight, Sight, WonderSight } from "../telescope/sights";
import type { WonderId } from "../telescope/wonders";
import { Lens, toAim } from "../telescope/sphere";
import { Pencil, type Mark, type Point } from "./Pencil";
import { drawWonder } from "./wonderSketches";

/** Size of the drawings, in their own units. */
export const SKETCH = { width: 300, height: 236 };

const PAPER = "var(--notebook-paper)";
const PENCIL = "var(--notebook-pencil)";
const RED = "var(--notebook-red)";

const CENTER: Point = [150, 106];
const FIGURE = { width: 190, height: 150 };

/** Place and radius, for a disc of radius 1. */
const CRATERS = [[-0.4, -0.35, 0.2], [0.25, -0.5, 0.12], [0.2, 0.15, 0.24], [-0.35, 0.4, 0.15], [-0.7, 0.1, 0.1]] as const;
/** The seas of the moon where they really are: Imbrium, Serenitatis, Tranquillitatis, Crisium, Fecunditatis, Nubium, Humorum and the Ocean of Storms. */
const SEAS = [
	[-0.23, -0.54, 0.24, 0.2], [0.27, -0.46, 0.16, 0.15], [0.51, -0.15, 0.17, 0.17], [0.8, -0.29, 0.09, 0.11],
	[0.76, 0.14, 0.11, 0.17], [-0.27, 0.34, 0.18, 0.13], [-0.56, 0.41, 0.1, 0.1], [-0.68, -0.18, 0.17, 0.34],
] as const;
/** Tycho, from where the longest streaks start. */
const TYCHO = [-0.14, 0.68] as const;
const CLOUDS = [-0.5, -0.1, 0.35, 0.7];
const BANDS = [-0.6, -0.42, -0.1, 0.08, 0.42, 0.62];
const FAINT_BANDS = [-0.3, 0.2];
/** The great moons of Jupiter, in radii of the planet. */
const JOVIAN_MOONS = [-1.75, -1.35, 1.4, 1.7];

/** What is drawn by hand of something seen through the telescope. `isSmall` is only its shape, for the index. */
export const drawSketch = (sight: Sight, isSmall = false): Mark[] => {
	if (sight.kind === "constellation") return drawConstellation(sight, isSmall);
	return sight.kind === "body" ? drawBody(sight, isSmall) : drawFar(sight, isSmall);
};

const drawFar = ({ id }: WonderSight, isSmall: boolean) => {
	const width = isSmall ? 5 : 2.2;
	const pencil = new Pencil(id, width);
	drawWonder(pencil, id as WonderId, width);
	return pencil.marks;
};

const drawConstellation = (sight: ConstellationSight, isSmall: boolean) => {
	const pencil = new Pencil(sight.id, isSmall ? 5 : 2.2);
	const points = placeStars(sight);
	const brightest = sight.id === "gamepad" ? -1 : findBrightest(sight);

	for (const [from, to] of sight.lines) {
		if (isSmall) pencil.line(points[from], points[to]);
		else pencil.firmLine(points[from], points[to]);
	}
	points.forEach((point, i) => {
		if (isSmall) return pencil.dot(point, i === brightest ? 13 : 8, i === brightest ? RED : PENCIL);
		const radius = Math.max(3.4, 9.5 - sight.stars[i].magnitude * 1.9);
		pencil.dot(point, radius, PAPER);
		pencil.star(point, radius + 1);
	});
	if (!isSmall && brightest >= 0) circle(pencil, points[brightest], findRoom(points[brightest], points, sight.lines));
	return pencil.marks;
};

const findBrightest = ({ stars }: ConstellationSight) =>
	stars.reduce((best, star, i) => (star.magnitude < stars[best].magnitude ? i : best), 0);

/** The stars as they are seen, as large as they fit. */
const placeStars = ({ stars, at, size }: ConstellationSight): Point[] => {
	const lens = new Lens();
	lens.aim(toAim(at), size * 2, { x: 0, y: 0, radius: 100 });
	const points = stars.map((star) => lens.project(star.at)!);
	const [left, right] = rangeOf(points.map(([x]) => x));
	const [top, bottom] = rangeOf(points.map(([, y]) => y));
	const scale = Math.min(FIGURE.width / (right - left), FIGURE.height / (bottom - top));
	return points.map(([x, y]) => [CENTER[0] + (x - (left + right) / 2) * scale, CENTER[1] + (y - (top + bottom) / 2) * scale]);
};

const rangeOf = (values: number[]) => [Math.min(...values), Math.max(...values)];

/** Circles a star in red, with a line to the place of its name. */
const circle = (pencil: Pencil, [x, y]: Point, name: Point) => {
	const style = { ink: "red", width: 1.8 } as const;
	const toRight = name[0] >= x ? 1 : -1;
	const toBottom = name[1] >= y ? 1 : -1;
	const isBeside = Math.abs(name[1] - y) < 20;
	const [endX, endY] = isBeside ? [name[0] - toRight * 34, name[1]] : [name[0], name[1] - toBottom * 13];
	const angle = Math.atan2(name[1] - y, name[0] - x);

	pencil.loop([x, y], 15, 14, style);
	pencil.path(
		`M${endX} ${endY}Q${(endX + x) / 2 + 4} ${(endY + y) / 2 + toBottom * 3} ${x + Math.cos(angle) * 18} ${y + Math.sin(angle) * 17}`,
		style,
	);
	pencil.word([name[0], name[1] + 6]);
};

/** The place around a star where a name is furthest from the lines. */
const findRoom = ([x, y]: Point, points: Point[], lines: ConstellationSight["lines"]): Point => {
	const drawn = lines.flatMap(([from, to]) => [0, 0.25, 0.5, 0.75, 1].map((part): Point => [
		points[from][0] + (points[to][0] - points[from][0]) * part,
		points[from][1] + (points[to][1] - points[from][1]) * part,
	]));
	const roomAt = ([left, top]: Point) =>
		Math.min(...drawn.flatMap(([a, b]) => [-30, 0, 30].map((along) => Math.hypot(a - left - along, (b - top) * 1.3))));

	return Array.from({ length: 16 }, (_, i): Point => {
		const angle = (i / 16) * Math.PI * 2;
		return [x + Math.cos(angle) * 62, y + Math.sin(angle) * 40];
	})
		.filter(([left, top]) => left > 42 && left < SKETCH.width - 42 && top > 14 && top < SKETCH.height - 14)
		.reduce((best, place) => (roomAt(place) > roomAt(best) ? place : best));
};

const drawBody = ({ id, body, size }: BodySight, isSmall: boolean) => {
	const width = isSmall ? 6 : 2.2;
	const pencil = new Pencil(id, width);
	const radius = isSmall ? 64 : 58 + size * 8;
	/** A point of the disc, from -1 to 1 in each direction. */
	const on = (left: number, top: number): Point => [CENTER[0] + left * radius, CENTER[1] + top * radius];
	const [x, y] = CENTER;
	const thin = { width: width * 0.7 };
	/** From one side of the disc to the other, at a height between -1 and 1. */
	const across = (height: number): [Point, Point] => {
		const half = Math.sqrt(1 - height ** 2) * radius;
		return [[x - half, y + height * radius], [x + half, y + height * radius]];
	};

	pencil.dot([x + 3, y + 2], radius - 2, body.color);
	pencil.loop(CENTER, radius, radius);
	if (body.hasRings) pencil.path(drawRing(radius), { width });
	if (isSmall) return pencil.marks;

	pencil.loop(CENTER, radius + 1, radius - 1, { width: width * 0.5 });
	switch (id) {
		case "moon":
			for (const [left, top, width, height] of SEAS) pencil.loop(on(left, top), width * radius, height * radius, thin);
			pencil.loop(on(...TYCHO), radius * 0.07, radius * 0.07, thin);
			for (const [left, top] of [[-0.55, 0.62], [0.12, 0.95], [0.32, 0.55], [-0.42, 0.25]]) pencil.line(on(...TYCHO), on(left, top), { width: 1 });
			break;
		case "mars":
			// Syrtis Major, the dark wedge, and the ice of the north
			pencil.path(`M${on(0.14, -0.3)}Q${on(0.42, -0.14)} ${on(0.3, 0.2)}Q${on(0.2, -0.02)} ${on(0.14, -0.3)}`, thin);
			pencil.path(`M${on(-0.66, 0.08)}Q${on(-0.2, 0.26)} ${on(0.3, 0.2)}Q${on(0.55, 0.3)} ${on(0.78, 0.22)}`, thin);
			pencil.loop(on(-0.32, -0.52), radius * 0.16, radius * 0.1, thin);
			pencil.loop(on(0.04, -0.87), radius * 0.26, radius * 0.09, thin);
			break;
		case "mercury":
			for (const [left, top, crater] of CRATERS) pencil.loop(on(left, top), crater * radius, crater * radius * 0.85, thin);
			break;
		default:
			if (body.surface === "clouds") {
				for (const height of CLOUDS) {
					const [[left, top], [right]] = across(height);
					const bend = radius * 0.3;
					pencil.path(`M${left} ${top}C${left + (right - left) * 0.3} ${top - bend} ${left + (right - left) * 0.6} ${top + bend} ${right} ${top}`, thin);
				}
			} else if (body.surface === "bands") {
				for (const height of BANDS) pencil.line(...across(height), thin);
			} else {
				for (const height of FAINT_BANDS) {
					const [from, to] = across(height);
					// Lying on its side, the bands stand up
					const stand = ([left, top]: Point): Point => [x + (top - y), y + (left - x)];
					if (body.tilt) pencil.line(stand(from), stand(to), thin);
					else pencil.line(from, to, thin);
				}
			}
	}
	// Phases, as they are seen
	if (id === "mercury" || id === "venus") pencil.path(`M${on(0, -1)}Q${on(0.7, 0)} ${on(0, 1)}`, { width });
	if (id === "jupiter") for (const along of JOVIAN_MOONS) pencil.dot(on(along, along * 0.05), 3, PENCIL);
	// The division between the two brightest rings, and the thin ring of Uranus
	if (body.hasRings) pencil.path(drawRing(radius, 0.86), thin);
	if (id === "uranus") pencil.loop(CENTER, radius * 0.34, radius * 1.5, thin);
	if (id === "neptune") pencil.loop(on(-0.2, 0.36), radius * 0.22, radius * 0.12, thin);
	if (body.spot) {
		const spot: Point = on(0.3, 0.36);
		pencil.loop(spot, radius * 0.2, radius * 0.11, { ink: "red" });
		pencil.path(`M236 172Q222 152 ${spot[0] + 17} ${spot[1] + 5}`, { ink: "red", width: 1.8 });
		pencil.word([250, 190]);
	}
	hatch(pencil, radius);
	return pencil.marks;
};

/** All around but behind the disc. */
const drawRing = (radius: number, scale = 1) => Array.from({ length: 21 }, (_, i) => {
	const angle = -1 + (i / 20) * 5.14;
	const along = Math.cos(angle) * radius * 1.75 * scale;
	const down = Math.sin(angle) * radius * 0.42 * scale;
	return `${i ? "L" : "M"}${(CENTER[0] + along * 0.94 + down * 0.34).toFixed(1)} ${(CENTER[1] - along * 0.34 + down * 0.94).toFixed(1)}`;
}).join("");

/** Shadow on the right of a disc, in short lines that end at its edge. */
const hatch = (pencil: Pencil, radius: number) => {
	for (let i = 0; i < 11; i++) {
		const height = -0.62 + i * 0.13;
		const edge = Math.sqrt(1 - height ** 2) * 0.96;
		const length = 0.16 + 0.34 * Math.sin((i / 10) * Math.PI);
		pencil.line(
			[CENTER[0] + edge * radius, CENTER[1] + height * radius],
			[CENTER[0] + (edge - length) * radius, CENTER[1] + (height + length * 0.5) * radius],
			{ width: 1.2 },
		);
	}
};
