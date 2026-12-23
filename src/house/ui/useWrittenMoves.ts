import { useCallback, useState } from "react";
import { STORAGE_KEYS } from "../../storageKeys";

const read = () => {
	try {
		return localStorage.getItem(STORAGE_KEYS.houseWrittenMoves) === "on";
	} catch {
		return false;
	}
};

/** Whether moving a figure is also said in writing, for those who ask for it. Screen readers always say it. */
export const useWrittenMoves = () => {
	const [isOn, setIsOn] = useState(read);

	const toggle = useCallback(() => {
		setIsOn(!isOn);
		try {
			localStorage.setItem(STORAGE_KEYS.houseWrittenMoves, isOn ? "off" : "on");
		} catch {
			// The choice lasts for this visit
		}
	}, [isOn]);

	return { isOn, toggle };
};

export type WrittenMoves = ReturnType<typeof useWrittenMoves>;
