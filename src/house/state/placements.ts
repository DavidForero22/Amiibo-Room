import type { FigurePlace, FigurePlaces } from "../engine/HouseEngine";
import { isBuilt, type BuiltRoomId } from "../rooms";
import { STORAGE_KEYS } from "../../storageKeys";

/** Where figures are kept to carry them around. As many as one likes. */
export const DRAWER = "drawer";

export type Home = BuiltRoomId | typeof DRAWER;

/** The room of a figure and, unless it has just been sent there, its spot. */
type Placement = { room: Home } & Partial<FigurePlace>;

/** More than these in one room would be too much for a phone. */
const MAX_IN_ROOM = 30;

/** In metres, farther than any room reaches: only a damaged file says so. */
const FAR = 100;

const isNumbers = (value: unknown, length: number) =>
	Array.isArray(value) && value.length === length && value.every((one) => Number.isFinite(one) && Math.abs(one) < FAR);

const isPlacement = (value: unknown): value is Placement => {
	if (typeof value !== "object" || value === null) return false;
	const { room, position, rotation } = value as Record<string, unknown>;
	if (typeof room !== "string" || (room !== DRAWER && !isBuilt(room))) return false;
	return position === undefined || (isNumbers(position, 3) && isNumbers(rotation, 4));
};

const read = (): [string, Placement][] => {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.housePlacements) ?? "{}");
		if (typeof stored !== "object" || stored === null) return [];
		return Object.entries(stored).filter((entry): entry is [string, Placement] => isPlacement(entry[1]));
	} catch {
		return [];
	}
};

/** Which room each figure is in, and where, or whether it is in the drawer. Kept in memory and saved on request. */
export class Placements {
	private readonly all = new Map(read());

	roomOf(id: string): Home | undefined {
		return this.all.get(id)?.room;
	}

	/** The figures of a room, with a null spot for those just sent there. */
	in(room: BuiltRoomId): FigurePlaces {
		const places: FigurePlaces = {};
		for (const [id, { room: own, position, rotation }] of this.all) {
			if (own === room) places[id] = position && rotation ? { position, rotation } : null;
		}
		return places;
	}

	/** In the drawer, with the last one kept first. */
	get inDrawer(): string[] {
		return [...this.all].filter(([, { room }]) => room === DRAWER).map(([id]) => id).reverse();
	}

	/** Figures living in rooms that are closed now lose their place, or nobody could reach them. */
	vacate(isClosed: (room: BuiltRoomId) => boolean) {
		for (const [id, { room }] of this.all) if (room !== DRAWER && isClosed(room)) this.all.delete(id);
	}

	/** How many more fit. `isKnown` leaves out figures that are no longer owned. */
	spaceIn(room: BuiltRoomId, isKnown: (id: string) => boolean) {
		return Math.max(0, MAX_IN_ROOM - Object.keys(this.in(room)).filter(isKnown).length);
	}

	/** Notes where the figures of a room are now. */
	record(room: BuiltRoomId, places: FigurePlaces) {
		for (const [id, place] of Object.entries(places)) this.all.set(id, { room, ...place });
	}

	/** Moves a figure to the drawer or to a room, where it will look for a spot. */
	send(id: string, room: Home) {
		// Removed first, so that it goes last
		this.all.delete(id);
		this.all.set(id, { room });
	}

	/** Only what `isSaved` accepts: test figures leave no trace. */
	save(isSaved: (id: string) => boolean) {
		const kept = [...this.all].filter(([id]) => isSaved(id));
		try {
			localStorage.setItem(STORAGE_KEYS.housePlacements, JSON.stringify(Object.fromEntries(kept)));
		} catch {
			// Full or unavailable: the figures will be back in their rows next time
		}
	}
}
