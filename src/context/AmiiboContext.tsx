import React, { useState, useEffect } from "react";
import { createBackup, download, valuesOf, type HouseParts } from "../logic/backup";
import { readCollection } from "../logic/collection";
import { askRestore, isSaving, local } from "../storage";
import { STORAGE_KEYS } from "../storageKeys";
import { AmiiboContext } from "./useAmiibo";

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

/**
 * Provider component.
 * Centralizes all business logic, data persistence, and file handling.
 */
export const AmiiboProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const [userAmiibos, setUserAmiibos] = useState(readCollection);

	// Loaded again when another tab changes it:
	// saving from an outdated list would erase what that tab added
	useEffect(() => {
		const onStorage = ({ key }: StorageEvent) => {
			if (key === STORAGE_KEYS.collection || key === null) setUserAmiibos(readCollection());
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);

	/**
	 * Internal helper to update both State and LocalStorage simultaneously.
	 * Prevents desynchronization.
	 */
	const saveToStorage = (list: Amiibo[]) => {
		setUserAmiibos(list);
		local.setItem(STORAGE_KEYS.collection, JSON.stringify(list));
	};

	/**
	 * Adds a new Amiibo to the collection.
	 * The very first figure is the favorite one.
	 */
	const unlockAmiibo = (amiibo: Amiibo) => {
		const newList = [...userAmiibos, { ...amiibo, isFavorite: userAmiibos.length === 0 }];
		saveToStorage(newList);
	};

	const exportCollection = (): boolean => {
		if (userAmiibos.length === 0) return false;
		download("collection", createBackup(userAmiibos));
		return true;
	};

	const replaceCollection = (list: Amiibo[], house?: HouseParts | null) => {
		saveToStorage(list);
		// With the figures back, what could not be read is of no use
		if (list.length > 0) local.removeItem(STORAGE_KEYS.damagedCollection);
		if (house && isSaving) askRestore(valuesOf(house));
	};

	return (
		<AmiiboContext.Provider
			value={{
				userAmiibos,
				unlockAmiibo,
				exportCollection,
				replaceCollection,
			}}
		>
			{children}
		</AmiiboContext.Provider>
	);
};
