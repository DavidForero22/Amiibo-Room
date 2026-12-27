import type { StarEntry, Tint } from "./constellations";
import { fromAtlas, SIGHTS, type Star } from "./sights";
import { toDirection, type Direction } from "./sphere";

const FAINT_STARS = 2100;
const CLOUDS = 110;
const DUST = 130;
const TINTS: readonly Tint[] = ["orange", "blue", "yellow"];

/** Bright stars that belong to no figure here. */
const LONE_STARS: readonly StarEntry[] = [
	[6.4, -52.7, -0.7, "yellow"], [1.63, -57.24, 0.5, "blue"], [22.96, -29.62, 1.2], [7.66, 5.22, 0.4, "yellow"],
	[5.28, 46, 0.1, "yellow"], [3.4, 49.9, 1.8], [2.12, 23.5, 2, "yellow"],
];

/** The Milky Way: the direction away from its plane, and the one of its center. */
const GALAXY_POLE = toDirection({ turn: 192.86, rise: 27.13 });
const GALAXY_CENTER = toDirection({ turn: 266.4, rise: -28.9 });

/** Always the same sequence, so the sky never changes from one visit to the next. */
const sequence = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** A point of the Milky Way: `along` it and `off` its middle, in degrees. */
const inMilkyWay = (along: number, off: number): Direction => {
	const [px, py, pz] = GALAXY_POLE;
	const [cx, cy, cz] = GALAXY_CENTER;
	const side = [py * cz - pz * cy, pz * cx - px * cz, px * cy - py * cx];
	const { cos, sin, PI } = Math;
	const [a, b] = [(along * PI) / 180, (off * PI) / 180];
	const mix = (i: 0 | 1 | 2) => cos(b) * (cos(a) * GALAXY_CENTER[i] + sin(a) * side[i]) + sin(b) * GALAXY_POLE[i];
	return [mix(0), mix(1), mix(2)];
};

/** Clouds of light of the Milky Way. */
export interface Cloud {
	at: Direction;
	size: number;
	color: number;
}

/** What fills the sky around the things to be found. */
export const buildBackdrop = (): { stars: Star[]; clouds: Cloud[]; dust: Cloud[] } => {
	const random = sequence(7);
	const faint = Array.from({ length: FAINT_STARS }, (_, i): Star => ({
		// Half of them, in the Milky Way
		at: i % 2
			? inMilkyWay(random() * 360, (random() + random() + random() - 1.5) * 22)
			: toDirection({ turn: random() * 360, rise: (Math.asin(random() * 2 - 1) * 180) / Math.PI }),
		magnitude: 3.9 + random() ** 0.6 * 2.9,
		tint: random() < 0.7 ? undefined : TINTS[Math.floor(random() * TINTS.length)],
	}));
	const lone = LONE_STARS.map(([hours, declination, magnitude, tint]): Star => ({ at: fromAtlas(hours, declination), magnitude, tint }));
	const inFigures = SIGHTS.flatMap((sight) => (sight.kind === "constellation" ? sight.stars : []));
	return {
		stars: [...inFigures, ...lone, ...faint],
		clouds: Array.from({ length: CLOUDS }, (_, i) => ({
			at: inMilkyWay((i * 360) / CLOUDS, (random() - 0.5) * 13), size: 0.6 + random(), color: i,
		})),
		// Dark lanes that hide part of its light
		dust: Array.from({ length: DUST }, (_, i) => ({
			at: inMilkyWay((i * 360) / DUST + random() * 4, (random() - 0.5) * 7), size: 0.12 + random() * 0.3, color: 0,
		})),
	};
};
