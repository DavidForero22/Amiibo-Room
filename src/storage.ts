import { FIGURES_DATABASE, STORAGE_KEYS } from "./storageKeys";

type Kind = "localStorage" | "sessionStorage";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** The one of the browser, or null if the person or the browser has it blocked: then just reading it throws. */
const find = (kind: Kind): Storage | null => {
	try {
		const store = window[kind];
		store.getItem(STORAGE_KEYS.collection);
		return store;
	} catch {
		return null;
	}
};

/** Lasts until the page is closed. */
const inMemory = (): Store => {
	const all = new Map<string, string>();
	return {
		getItem: (key) => all.get(key) ?? null,
		setItem: (key, value) => void all.set(key, value),
		removeItem: (key) => void all.delete(key),
	};
};

const foundLocal = find("localStorage");
const foundSession = find("sessionStorage");

/** Like those of the browser, but they work even where it does not let the page save. */
export const local: Store = foundLocal ?? inMemory();
export const session: Store = foundSession ?? inMemory();

/** Whether what is done will still be there on the next visit. */
export const isSaving = foundLocal !== null;

/**
 * Leaves the browser as if the person had never come. It is done by the next
 * page, before it starts: this one saves the house on its way out.
 */
export const eraseEverything = () => {
	session.setItem(STORAGE_KEYS.eraseAsked, "1");
	window.location.reload();
};

/** Call it before anything is read. */
export const eraseIfAsked = () => {
	if (session.getItem(STORAGE_KEYS.eraseAsked) === null) return;
	for (const key of Object.values(STORAGE_KEYS)) {
		local.removeItem(key);
		session.removeItem(key);
	}
	try {
		indexedDB.deleteDatabase(FIGURES_DATABASE);
	} catch {
		// Blocked too, so there is nothing in it
	}
};

/**
 * Saves each value under its key, or removes it if it is null, when the page
 * loads again: until then, the house would write over them on its way out.
 */
export const askRestore = (values: Record<string, string | null>) =>
	session.setItem(STORAGE_KEYS.restoreAsked, JSON.stringify(values));

/** Call it before anything is read. */
export const restoreIfAsked = () => {
	const asked = session.getItem(STORAGE_KEYS.restoreAsked);
	if (asked === null) return;
	session.removeItem(STORAGE_KEYS.restoreAsked);
	for (const [key, value] of Object.entries(JSON.parse(asked) as Record<string, string | null>)) {
		if (value === null) local.removeItem(key);
		else local.setItem(key, value);
	}
};
