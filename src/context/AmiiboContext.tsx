import React, { createContext, useState, useEffect, useContext } from "react";
import { amiiboId, isAmiiboList } from "../logic/utils";
import { STORAGE_KEYS } from "../storageKeys";

/**
 * Represents the structure of an Amiibo object.
 */
export interface Amiibo {
	amiiboSeries: string;
	character: string;
	gameSeries: string;
	head: string;
	image: string;
	imgwebp?: string;
	name: string;
	release: {
		au?: string | null;
		eu?: string | null;
		jp?: string | null;
		na?: string | null;
	};
	tail: string;
	type?: string;
	/** ISO 8601 timestamp; collections saved before the migration hold a locale-formatted date. */
	unlockedAt?: string;
	isFavorite?: boolean;
}

export type ImportResult =
	| { status: "ok"; list: Amiibo[] }
	| { status: "invalid" | "read" };

/**
 * Defines the shape of the Context.
 * Includes state access and methods for data manipulation.
 */
interface AmiiboContextType {
	userAmiibos: Amiibo[];
	unlockAmiibo: (amiibo: Amiibo) => void;
	toggleFavorite: (amiibo: Amiibo) => void;
	clearStorage: () => void;

	// Data Management Methods (Import/Export)
	exportCollection: () => boolean;
	/** Reads and validates an export without touching the saved collection. */
	parseImportFile: (file: File) => Promise<ImportResult>;
	/** Replaces the saved collection (callers confirm first when it is not empty). */
	replaceCollection: (list: Amiibo[]) => void;

	// Confetti State
	isConfettiActive: boolean;
	triggerConfetti: () => void;
	stopConfetti: () => void;
}

const AmiiboContext = createContext<AmiiboContextType | undefined>(undefined);

/**
 * Provider component.
 * Centralizes all business logic, data persistence, and file handling.
 */
export const AmiiboProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const [userAmiibos, setUserAmiibos] = useState<Amiibo[]>([]);
	const [isConfettiActive, setIsConfettiActive] = useState(false);

	// Load from Local Storage on mount, and again when another tab changes it:
	// saving from an outdated list would erase what that tab added
	useEffect(() => {
		const load = () => setUserAmiibos(JSON.parse(localStorage.getItem(STORAGE_KEYS.collection) ?? "[]"));
		const onStorage = ({ key }: StorageEvent) => {
			if (key === STORAGE_KEYS.collection || key === null) load();
		};
		load();
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);

	/**
	 * Internal helper to update both State and LocalStorage simultaneously.
	 * Prevents desynchronization.
	 */
	const saveToStorage = (list: Amiibo[]) => {
		setUserAmiibos(list);
		localStorage.setItem(STORAGE_KEYS.collection, JSON.stringify(list));
	};

	/**
	 * Adds a new Amiibo to the collection.
	 * The very first figure starts as a favorite so the shelves aren't empty.
	 */
	const unlockAmiibo = (amiibo: Amiibo) => {
		const newList = [...userAmiibos, { ...amiibo, isFavorite: userAmiibos.length === 0 }];
		saveToStorage(newList);
	};

	/**
	 * Toggles the favorite status of a specific Amiibo.
	 */
	const toggleFavorite = (target: Amiibo) => {
		const targetId = amiiboId(target);
		const updatedList = userAmiibos.map((amiibo) => {
			if (amiiboId(amiibo) === targetId) {
				return { ...amiibo, isFavorite: !amiibo.isFavorite };
			}
			return amiibo;
		});
		saveToStorage(updatedList);
	};

	/**
	 * Wipes all data from memory and storage.
	 */
	const clearStorage = () => {
		localStorage.removeItem(STORAGE_KEYS.collection);
		setUserAmiibos([]);
	};

	/**
	 * Logic to export data to a JSON file.
	 * Handles Blob creation and DOM anchor manipulation.
	 * @returns {boolean} True if export started, false if no data to export.
	 */
	const exportCollection = (): boolean => {
		if (userAmiibos.length === 0) return false;

		const dataStr = JSON.stringify(userAmiibos, null, 2);
		const blob = new Blob([dataStr], { type: "application/json" });
		const url = URL.createObjectURL(blob);

		const link = document.createElement("a");
		link.href = url;
		link.download = `amiibo-room-collection-${new Date()
			.toISOString()
			.slice(0, 10)}.json`;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);

		return true;
	};

	/**
	 * Reads a JSON export and validates it. Nothing is saved: replacing the
	 * collection is destructive, so the caller confirms and then calls
	 * `replaceCollection`.
	 */
	const parseImportFile = (file: File): Promise<ImportResult> => {
		return new Promise((resolve) => {
			const reader = new FileReader();

			reader.onload = (event) => {
				try {
					const json: unknown = JSON.parse(event.target?.result as string);
					if (isAmiiboList(json)) {
						resolve({ status: "ok", list: json });
					} else {
						console.error("Invalid format: not an Amiibo list");
						resolve({ status: "invalid" });
					}
				} catch (error) {
					console.error("Error parsing JSON", error);
					resolve({ status: "invalid" });
				}
			};

			reader.onerror = () => {
				console.error("Error reading file");
				resolve({ status: "read" });
			};

			reader.readAsText(file);
		});
	};

	const replaceCollection = (list: Amiibo[]) => saveToStorage(list);

	const triggerConfetti = () => setIsConfettiActive(true);
	const stopConfetti = () => setIsConfettiActive(false);

	return (
		<AmiiboContext.Provider
			value={{
				userAmiibos,
				unlockAmiibo,
				toggleFavorite,
				clearStorage,
				exportCollection,
				parseImportFile,
				replaceCollection,
				isConfettiActive,
				triggerConfetti,
				stopConfetti,
			}}
		>
			{children}
		</AmiiboContext.Provider>
	);
};

/**
 * Hook to consume the Amiibo Context.
 */
export const useAmiibo = () => {
	const context = useContext(AmiiboContext);
	if (!context)
		throw new Error("useAmiibo must be used within an AmiiboProvider");
	return context;
};
