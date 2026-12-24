import { STORAGE_KEYS } from "../../storageKeys";

const KEPT = 3;

/** Best scores in the arcade game, from most to fewest points. */
export const readRecords = (): readonly number[] => {
	try {
		// It used to be a single number
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.houseRecord) ?? "[]");
		return best([stored].flat().filter((score): score is number => Number.isFinite(score)));
	} catch {
		return [];
	}
};

/** @returns the best scores, with the new one if it is among them. */
export const saveRecord = (records: readonly number[], score: number): readonly number[] => {
	const kept = best([...records, score]);
	try {
		localStorage.setItem(STORAGE_KEYS.houseRecord, JSON.stringify(kept));
	} catch {
		// They last until the room is left
	}
	return kept;
};

const best = (scores: readonly number[]) =>
	[...new Set(scores)].filter((score) => score > 0).sort((a, b) => b - a).slice(0, KEPT);
