import { STORAGE_KEYS } from "../../storageKeys";
import { isSightId, type SightId } from "../telescope/sights";

/** What has been discovered through the telescope, and when. */
export type Discoveries = ReadonlyMap<SightId, number>;

const isDiscovery = (entry: unknown): entry is [SightId, number] =>
	Array.isArray(entry) && isSightId(entry[0]) && typeof entry[1] === "number" && !Number.isNaN(new Date(entry[1]).getTime());

export const readDiscoveries = (): Discoveries => {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.houseDiscoveries) ?? "null");
		return new Map(Array.isArray(stored) ? stored.filter(isDiscovery) : []);
	} catch {
		return new Map();
	}
};

export const saveDiscoveries = (found: Discoveries) => {
	try {
		localStorage.setItem(STORAGE_KEYS.houseDiscoveries, JSON.stringify([...found]));
	} catch {
		// They last until the telescope is left
	}
};
