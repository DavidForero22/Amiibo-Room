import type { Amiibo } from "../../context/AmiiboContext";
import { amiiboId } from "../../logic/utils";
import type { Figure } from "../engine/figures/figure";
import type { BuiltRoomId } from "../rooms";
import type { Placements } from "./placements";

export const toFigure = (amiibo: Amiibo): Figure => ({
	id: amiiboId(amiibo),
	name: amiibo.name,
	character: amiibo.character,
	series: amiibo.gameSeries,
	image: amiibo.imgwebp ?? amiibo.image,
	isFavorite: amiibo.isFavorite,
});

/** The collection as figures: first the favorites, then the newest. */
export const collectionFigures = (collection: readonly Amiibo[]): Figure[] =>
	[...collection]
		.reverse()
		.sort((a, b) => Number(b.isFavorite ?? false) - Number(a.isFavorite ?? false))
		.map(toFigure);

/**
 * The figures of a room: those that live there and, after them, those with no
 * room yet. The engine takes as many of the latter as fit, and that makes them
 * live there; the rest wait for the next room.
 */
export const figuresForRoom = (figures: readonly Figure[], room: BuiltRoomId, placements: Placements): Figure[] => {
	const isHere = ({ id }: Figure) => placements.roomOf(id) === room;
	const isHomeless = ({ id }: Figure) => placements.roomOf(id) === undefined;
	return [...figures.filter(isHere), ...figures.filter(isHomeless)];
};
