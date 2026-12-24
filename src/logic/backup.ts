import type { Amiibo } from "../context/AmiiboContext";
import { STORAGE_KEYS } from "../storageKeys";
import { amiiboId, isAmiibo, withKnownImages } from "./utils";

/** What a backup keeps besides the figures. Its readers, in src/house/state, leave out what is not valid. */
const PARTS = {
	placements: STORAGE_KEYS.housePlacements,
	achievements: STORAGE_KEYS.houseAchievements,
	discoveries: STORAGE_KEYS.houseDiscoveries,
	visited: STORAGE_KEYS.houseVisited,
	records: STORAGE_KEYS.houseRecord,
} as const;

const PART_NAMES = Object.keys(PARTS) as (keyof typeof PARTS)[];

/** Null is that there was nothing of it. */
export type HouseParts = Partial<Record<keyof typeof PARTS, unknown>>;

export interface Backup {
	figures: Amiibo[];
	/** Null in the files of the first version, which only had the figures. */
	house: HouseParts | null;
}

export type BackupResult = { status: "ok"; backup: Backup } | { status: "invalid" | "read" };

const savers = new Set<() => void>();

/** For what the house keeps in memory: it is saved before it is copied. @returns a function to stop. */
export const saveBeforeBackup = (save: () => void) => {
	savers.add(save);
	return () => void savers.delete(save);
};

const readPart = (key: string): unknown => {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null");
	} catch {
		return null;
	}
};

export const createBackup = (figures: readonly Amiibo[]) => {
	savers.forEach((save) => save());
	const house = Object.fromEntries(PART_NAMES.map((name) => [name, readPart(PARTS[name])]));
	return JSON.stringify({ app: "amiibo-room", version: 2, figures, house }, null, 2);
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/** @returns null if it is not a backup of this site. */
const parse = (text: string): Backup | null => {
	const stored: unknown = JSON.parse(text);
	// In the first version, it was just the list
	const list = isRecord(stored) ? stored.figures : stored;
	if (!Array.isArray(list) || list.length === 0 || !list.every(isAmiibo)) return null;
	const byId = new Map<string, Amiibo>();
	for (const figure of list) if (!byId.has(amiiboId(figure))) byId.set(amiiboId(figure), withKnownImages(figure));
	const house = isRecord(stored) && isRecord(stored.house) ? stored.house : null;
	return {
		figures: [...byId.values()],
		house: house && Object.fromEntries(PART_NAMES.filter((name) => name in house).map((name) => [name, house[name]])),
	};
};

/** Reads a backup without touching what is saved: replacing it is asked first. */
export const readBackup = async (file: File): Promise<BackupResult> => {
	let text: string;
	try {
		text = await file.text();
	} catch {
		return { status: "read" };
	}
	try {
		const backup = parse(text);
		return backup ? { status: "ok", backup } : { status: "invalid" };
	} catch {
		return { status: "invalid" };
	}
};

/** By its key, what each part leaves saved, or null to remove it. */
export const valuesOf = (house: HouseParts): Record<string, string | null> =>
	Object.fromEntries(
		PART_NAMES.filter((name) => name in house).map((name) => [PARTS[name], house[name] === null ? null : JSON.stringify(house[name])])
	);

/** Saves a text as a file of the person. */
export const download = (name: string, text: string) => {
	const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = `amiibo-room-${name}-${new Date().toISOString().slice(0, 10)}.json`;
	document.body.appendChild(link);
	link.click();
	link.remove();
};
