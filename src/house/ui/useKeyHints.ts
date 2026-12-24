import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "../../storageKeys";
import { showKeys } from "../state/keyHints";

/** Phones and tablets are used with the fingers: there are no keys to show. */
const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");

const watchDevice = (onChange: () => void) => {
	desktop.addEventListener("change", onChange);
	return () => desktop.removeEventListener("change", onChange);
};

const read = () => {
	try {
		return localStorage.getItem(STORAGE_KEYS.houseKeyHints) !== "off";
	} catch {
		return true;
	}
};

/** Whether the buttons show the key that does the same. The keys work either way. */
export const useKeyHints = () => {
	const [isWanted, setIsWanted] = useState(read);
	const isAvailable = useSyncExternalStore(watchDevice, () => desktop.matches);
	const isOn = isAvailable && isWanted;

	useLayoutEffect(() => showKeys(isOn), [isOn]);

	const toggle = useCallback(() => {
		if (!isAvailable) return;
		setIsWanted(!isWanted);
		try {
			localStorage.setItem(STORAGE_KEYS.houseKeyHints, isWanted ? "off" : "on");
		} catch {
			// The choice lasts for this visit
		}
	}, [isAvailable, isWanted]);

	return { isOn, isAvailable, toggle };
};

export type KeyHints = ReturnType<typeof useKeyHints>;
