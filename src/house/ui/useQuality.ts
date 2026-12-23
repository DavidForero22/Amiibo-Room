import { useCallback, useState } from "react";
import { STORAGE_KEYS } from "../../storageKeys";
import { QUALITY, type QualityLevel } from "../engine/quality";

/** "auto" starts with what suits the device, and lowers it if it cannot keep up. */
export type QualityChoice = "auto" | QualityLevel;

export const QUALITY_CHOICES: readonly QualityChoice[] = ["auto", "high", "medium", "low"];

const read = (): QualityChoice => {
	try {
		const saved = localStorage.getItem(STORAGE_KEYS.houseQuality);
		return saved && Object.hasOwn(QUALITY, saved) ? (saved as QualityLevel) : "auto";
	} catch {
		return "auto";
	}
};

/** How well the 3D is drawn, as the person wants it. */
export const useQuality = () => {
	const [choice, setChoice] = useState(read);

	const choose = useCallback((choice: QualityChoice) => {
		setChoice(choice);
		try {
			localStorage.setItem(STORAGE_KEYS.houseQuality, choice);
		} catch {
			// The choice lasts for this visit
		}
	}, []);

	return { choice, choose };
};

export type QualityControls = ReturnType<typeof useQuality>;
