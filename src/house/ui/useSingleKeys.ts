import { useSyncExternalStore } from "react";
import { areSingleKeysOn, watchSingleKeys } from "../state/singleKeys";

/** Whether the shortcuts of one letter work, to only offer them then. */
export const useSingleKeys = () => useSyncExternalStore(watchSingleKeys, areSingleKeysOn);

/** @returns what goes in `aria-keyshortcuts` for a letter: nothing while they are off. */
export const useKeyName = () => {
	const isOn = useSingleKeys();
	return (key: string) => (isOn ? key : undefined);
};
