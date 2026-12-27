/**
 * The faint sky that only comes out up close: far too many stars to keep, so the ones in sight
 * are worked out from their place in a grid. Always the same ones.
 */
import { clamp } from "../engine/math";
import { noise } from "./noise";
import type { Aim } from "./sphere";

/** Side of a cell in degrees, degrees across the lens from which it shows, stars in each one and their size in pixels. */
const DEPTHS = [
	{ cell: 4, from: 45, stars: 8, size: 0.7 },
	{ cell: 1.2, from: 14, stars: 6, size: 0.65 },
	{ cell: 0.34, from: 4, stars: 4, size: 0.6 },
] as const;
/** Away from the plane of the Milky Way. */
const POLE = { turn: 192.86, rise: 27.13 };
const RADIANS = Math.PI / 180;

export interface FaintStar {
	turn: number;
	rise: number;
	size: number;
	strength: number;
	/** From 0 to 1, to pick its color. */
	hue: number;
}

export interface FarGalaxy {
	turn: number;
	rise: number;
	/** Radius in degrees. */
	size: number;
	/** How it leans and how flat it looks. */
	tilt: number;
	flat: number;
	strength: number;
}

const inMilkyWay = (turn: number, rise: number) =>
	Math.abs(
		Math.sin(rise * RADIANS) * Math.sin(POLE.rise * RADIANS)
		+ Math.cos(rise * RADIANS) * Math.cos(POLE.rise * RADIANS) * Math.cos((turn - POLE.turn) * RADIANS),
	) < 0.2;

/** Calls `visit` with every cell of a grid of `cell` degrees that is within `reach` degrees of the aim. */
const cellsAround = ({ turn, rise }: Aim, reach: number, cell: number, visit: (row: number, column: number, wide: number) => void) => {
	const first = Math.max(Math.floor(-90 / cell), Math.floor((rise - reach) / cell));
	const last = Math.min(Math.ceil(90 / cell) - 1, Math.floor((rise + reach) / cell));
	for (let row = first; row <= last; row++) {
		const shrink = Math.max(0.02, Math.cos((row + 0.5) * cell * RADIANS));
		// As many columns as fit around at this height
		const columns = Math.max(1, Math.round((360 * shrink) / cell));
		const wide = 360 / columns;
		const half = Math.min(180, reach / shrink);
		const from = Math.floor((turn - half) / wide);
		const to = Math.min(from + columns - 1, Math.floor((turn + half) / wide));
		for (let column = from; column <= to; column++) visit(row, ((column % columns) + columns) % columns, wide);
	}
};

/** The faint stars and galaxies of what the lens takes in. */
export const faintSky = (aim: Aim, fieldOfView: number) => {
	const stars: FaintStar[] = [];
	const galaxies: FarGalaxy[] = [];
	const reach = fieldOfView * 0.54;

	DEPTHS.forEach(({ cell, from, stars: count, size }, depth) => {
		// They come out little by little
		const showing = clamp((from - fieldOfView) / (from * 0.45), 0, 1);
		if (!showing) return;
		cellsAround(aim, reach, cell, (row, column, wide) => {
			const crowd = inMilkyWay(column * wide, row * cell) ? count * 2 : count;
			for (let i = 0; i < crowd; i++) {
				const dim = noise(column, row, depth * 31 + i);
				stars.push({
					turn: (column + noise(row, i, depth + 101)) * wide,
					rise: (row + noise(i, column, depth + 211)) * cell,
					size: size * (0.7 + dim * dim),
					strength: showing * (0.25 + 0.55 * dim),
					hue: noise(i, row, column),
				});
			}
			// Now and then, a galaxy with no name
			if (depth === 1 && noise(row, column, 977) < 0.06) {
				galaxies.push({
					turn: (column + noise(column, row, 331)) * wide,
					rise: (row + noise(row, column, 557)) * cell,
					size: 0.04 + noise(column, row, 769) * 0.1,
					tilt: noise(column, 5, row) * Math.PI,
					flat: 0.25 + noise(row, 9, column) * 0.6,
					strength: showing,
				});
			}
		});
	});
	return { stars, galaxies };
};
