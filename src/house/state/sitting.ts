import { STORAGE_KEYS } from "../../storageKeys";

/** Away for longer than this (another tab, the computer asleep), the count starts over. */
const BREAK_MS = 5 * 60_000;

interface Sitting {
	since: number;
	seenAt: number;
}

const read = (): Sitting | null => {
	try {
		const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.houseSitting) ?? "null") as Partial<Sitting> | null;
		return Number.isFinite(stored?.since) && Number.isFinite(stored?.seenAt) ? (stored as Sitting) : null;
	} catch {
		return null;
	}
};

/**
 * Notes that the house is being looked at right now. It has to be called more
 * often than BREAK_MS. It lives as long as the tab, so reloading does not end it.
 * @returns for how long it has been, without a break.
 */
export const keepSitting = (now = Date.now()): number => {
	const last = read();
	const away = last ? now - last.seenAt : Infinity;
	const since = last && away >= 0 && away <= BREAK_MS ? last.since : now;
	try {
		sessionStorage.setItem(STORAGE_KEYS.houseSitting, JSON.stringify({ since, seenAt: now }));
	} catch {
		// With no storage there is no telling for how long
	}
	return now - since;
};
