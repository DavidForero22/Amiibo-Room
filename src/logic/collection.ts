import type { Amiibo } from "../context/AmiiboContext";
import { local } from "../storage";
import { STORAGE_KEYS } from "../storageKeys";
import { isAmiibo } from "./utils";

/**
 * The saved figures. If some cannot be read, the house opens with the rest and
 * all that was saved is kept apart, as it was, before anything writes over it.
 */
export const readCollection = (): Amiibo[] => {
	const saved = local.getItem(STORAGE_KEYS.collection);
	if (saved === null) return [];
	let stored: unknown;
	try {
		stored = JSON.parse(saved);
	} catch {
		stored = null;
	}
	const figures = Array.isArray(stored) ? stored.filter(isAmiibo) : [];
	if (!Array.isArray(stored) || figures.length < stored.length) keepApart(saved, figures);
	return figures;
};

let isDamageNew = false;

const keepApart = (saved: string, figures: Amiibo[]) => {
	isDamageNew = true;
	try {
		local.setItem(STORAGE_KEYS.damagedCollection, saved);
		// Not to find it again on every visit
		local.setItem(STORAGE_KEYS.collection, JSON.stringify(figures));
	} catch {
		// Full: it stays where it was
	}
};

/** Whether it has been found in this visit. */
export const hasNewDamage = () => isDamageNew;

/** What was saved and could not be read, as it was. */
export const readDamaged = () => local.getItem(STORAGE_KEYS.damagedCollection);
