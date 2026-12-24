import { useEffect, useRef } from "react";
import { areSingleKeysOn } from "../state/singleKeys";

/** While a window is open, the keys are its own. */
export const isWindowOpen = () => document.querySelector("dialog[open]") !== null;

/** Where letters are written, or choose from a list. */
const TYPING = 'input:not([type="radio"], [type="checkbox"]), select, textarea';

/** What each key does, in lower case, wherever the focus is. Letters and numbers can be turned off in the options. */
export const useShortcuts = (actions: Readonly<Record<string, () => void>>, isEnabled = true) => {
	const latest = useRef(actions);
	useEffect(() => {
		latest.current = actions;
	});

	useEffect(() => {
		if (!isEnabled) return;
		const onKey = (event: KeyboardEvent) => {
			const { key, target, repeat, ctrlKey, metaKey, altKey, defaultPrevented } = event;
			if (repeat || ctrlKey || metaKey || altKey || defaultPrevented) return;
			if (target instanceof Element && target.closest(TYPING)) return;
			const name = key.toLowerCase();
			if (name.length === 1 && !areSingleKeysOn()) return;
			if (!Object.hasOwn(latest.current, name)) return;
			event.preventDefault();
			latest.current[name]();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isEnabled]);
};
