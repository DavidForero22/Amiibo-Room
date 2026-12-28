import { useEffect, useState } from "react";

/**
 * Whether the test panel is shown: Ctrl + Alt + P shows or hides it,
 * also on the published site. It starts shown only in development, and nothing
 * is remembered.
 */
export const useTestMode = () => {
	const [isOn, setIsOn] = useState(import.meta.env.DEV);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			const { code, repeat, ctrlKey, altKey, shiftKey } = event;
			// By the key and not the letter, which Alt changes on some keyboards
			if (code !== "KeyP" || !ctrlKey || !altKey || shiftKey || repeat) return;
			event.preventDefault();
			setIsOn((on) => !on);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	return isOn;
};
