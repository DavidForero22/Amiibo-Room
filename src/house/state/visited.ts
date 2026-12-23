import { isBuilt, type BuiltRoomId } from "../rooms";
import { STORAGE_KEYS } from "../../storageKeys";

/** Rooms already entered, so a door only makes a fuss the first time. */
export const readVisited = (): BuiltRoomId[] => {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.houseVisited) ?? "[]");
		return Array.isArray(stored) ? stored.filter((room) => typeof room === "string" && isBuilt(room)) : [];
	} catch {
		return [];
	}
};

export const saveVisited = (rooms: readonly BuiltRoomId[]) => {
	try {
		localStorage.setItem(STORAGE_KEYS.houseVisited, JSON.stringify(rooms));
	} catch {
		// The door will look new again, nothing else
	}
};
