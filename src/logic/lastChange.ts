import { session } from "../storage";
import { STORAGE_KEYS } from "../storageKeys";

/** What was done to the whole collection just before loading the page again. */
interface Change {
	kind: "imported" | "deleted";
	/** How many figures there are now. */
	count: number;
}

export const noteChange = (count: number) => session.setItem(STORAGE_KEYS.lastChange, String(count));

/** Only once: after that, it has been told. */
export const takeChange = (): Change | null => {
	const count = Number(session.getItem(STORAGE_KEYS.lastChange) ?? NaN);
	session.removeItem(STORAGE_KEYS.lastChange);
	if (!Number.isInteger(count)) return null;
	return { kind: count > 0 ? "imported" : "deleted", count };
};
