import { local } from "../../storage";
import { STORAGE_KEYS } from "../../storageKeys";

const watchers = new Set<() => void>();
/** Read the first time it is asked for: before that, everything may be about to be erased. */
let isOn: boolean | undefined;

/**
 * Whether letters and numbers do things on their own. Who talks to the computer
 * or presses keys by accident can turn them off (WCAG 2.1.4). Arrows, Enter,
 * Escape and Alt always work, and so do the letters that need the focus on the room.
 */
export const areSingleKeysOn = () => (isOn ??= local.getItem(STORAGE_KEYS.houseSingleKeys) !== "off");

export const toggleSingleKeys = () => {
	isOn = !areSingleKeysOn();
	local.setItem(STORAGE_KEYS.houseSingleKeys, isOn ? "on" : "off");
	watchers.forEach((watcher) => watcher());
};

export const watchSingleKeys = (watcher: () => void) => {
	watchers.add(watcher);
	return () => void watchers.delete(watcher);
};
