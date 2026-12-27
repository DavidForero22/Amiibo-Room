import { BODIES, type Body } from "./bodies";
import { CONSTELLATIONS, type Constellation, type Tint } from "./constellations";
import { angleBetween, middleOf, toDirection, type Direction } from "./sphere";
import { WONDERS, type Wonder } from "./wonders";

export interface Star {
	at: Direction;
	magnitude: number;
	tint?: Tint;
}

export type SightId = keyof typeof CONSTELLATIONS | keyof typeof BODIES | keyof typeof WONDERS;

interface Found {
	id: SightId;
	at: Direction;
	/** Radius, in degrees. */
	size: number;
}

export interface ConstellationSight extends Found {
	kind: "constellation";
	stars: readonly Star[];
	lines: Constellation["lines"];
}

export interface BodySight extends Found {
	kind: "body";
	body: Body;
}

export interface WonderSight extends Found {
	kind: "wonder";
	wonder: Wonder;
}

/** Something that can be found through the telescope. */
export type Sight = ConstellationSight | BodySight | WonderSight;

/** From the hours and degrees of a star atlas. */
export const fromAtlas = (hours: number, declination: number) => toDirection({ turn: hours * 15, rise: declination });

const toConstellation = ([id, { stars: entries, lines }]: [string, Constellation]): ConstellationSight => {
	const stars = entries.map(([hours, declination, magnitude, tint]) => ({ at: fromAtlas(hours, declination), magnitude, tint }));
	const at = middleOf(stars.map((star) => star.at));
	const size = Math.max(...stars.map((star) => angleBetween(star.at, at)));
	return { kind: "constellation", id: id as SightId, at, size, stars, lines };
};

const toBody = ([id, body]: [string, Body]): BodySight => ({
	kind: "body", id: id as SightId, at: fromAtlas(body.hours, body.declination), size: body.size, body,
});

const toWonder = ([id, wonder]: [string, Wonder]): WonderSight => ({
	kind: "wonder", id: id as SightId, at: fromAtlas(wonder.hours, wonder.declination), size: wonder.size, wonder,
});

/** Everything to be found, in the order of the notebook. */
export const SIGHTS: readonly Sight[] = [
	...Object.entries(CONSTELLATIONS).map(toConstellation),
	...Object.entries(BODIES).map(toBody),
	...Object.entries(WONDERS).map(toWonder),
];

export const isSightId = (id: unknown): id is SightId => typeof id === "string" && (id in CONSTELLATIONS || id in BODIES || id in WONDERS);
