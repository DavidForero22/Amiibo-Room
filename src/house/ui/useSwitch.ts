import { useCallback, useState } from "react";
import { local } from "../../storage";
import type { STORAGE_KEYS } from "../../storageKeys";

/** Something that is off until the person turns it on, and stays so on the next visit. */
export const useSwitch = (key: (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]) => {
	const [isOn, setIsOn] = useState(() => local.getItem(key) === "on");

	const toggle = useCallback(() => {
		setIsOn(!isOn);
		local.setItem(key, isOn ? "off" : "on");
	}, [key, isOn]);

	return { isOn, toggle };
};

export type Switch = ReturnType<typeof useSwitch>;
