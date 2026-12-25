import { useCallback, useEffect, useMemo, useState } from "react";
import type { Festivity } from "../engine/festivity";
import { celebrationOn, type Celebration } from "../state/festivities";
import { STORAGE_KEYS } from "../../storageKeys";

const MINUTE = 60_000;

const read = () => {
	try {
		return localStorage.getItem(STORAGE_KEYS.houseFestivities) !== "off";
	} catch {
		return true;
	}
};

/** What the house is dressed up for today, unless the person prefers it as always. */
export const useFestivities = () => {
	const [isOn, setIsOn] = useState(read);
	/** By day, so that the rest only hears of it at midnight. */
	const [day, setDay] = useState(() => new Date().toDateString());
	/** To see any of them while testing. */
	const [sample, setSample] = useState<Festivity | "none" | null>(null);

	useEffect(() => {
		const timer = setInterval(() => setDay(new Date().toDateString()), MINUTE);
		return () => clearInterval(timer);
	}, []);

	const toggle = useCallback(() => {
		setIsOn(!isOn);
		try {
			localStorage.setItem(STORAGE_KEYS.houseFestivities, isOn ? "off" : "on");
		} catch {
			// The choice lasts for this visit
		}
	}, [isOn]);

	const today = useMemo((): Celebration | null => {
		if (sample === "none") return null;
		return sample ? { outside: sample, inside: sample } : celebrationOn(new Date(day));
	}, [sample, day]);

	return { isOn, toggle, today, shown: isOn ? today : null, setSample };
};

export type FestivityControls = ReturnType<typeof useFestivities>;
