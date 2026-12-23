import { STORAGE_KEYS } from "../../storageKeys";

/** Best score in the arcade game. */
export const readRecord = (): number => {
	try {
		const stored = Number(localStorage.getItem(STORAGE_KEYS.houseRecord));
		return Number.isFinite(stored) ? stored : 0;
	} catch {
		return 0;
	}
};

export const saveRecord = (score: number) => {
	try {
		localStorage.setItem(STORAGE_KEYS.houseRecord, String(score));
	} catch {
		// It lasts until the room is left
	}
};
