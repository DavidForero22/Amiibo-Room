import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { areSingleKeysOn } from "../state/singleKeys";
import { isWindowOpen } from "./useShortcuts";

export type Panel = "map" | "drawer";

/** "sprung" is open by itself while something is carried, and closes the same way. */
type Panels = Readonly<Record<Panel, "closed" | "open" | "sprung">>;

/** Holding Alt longer than this shows the map only while it is held. */
const TAP_MS = 300;
/** After letting a figure go, time to see where it went. */
const RELAX_MS = 900;
const PANEL_KEYS: Record<string, Panel> = { m: "map", c: "drawer" };

/** What is unfolded: the map (Alt or M) and the drawer (C). */
export const usePanels = (isEnabled: boolean) => {
	const [panels, setPanels] = useState<Panels>({ map: "closed", drawer: "closed" });
	const relaxing = useRef<ReturnType<typeof setTimeout>>(undefined);

	const toggle = useCallback((panel: Panel, on?: boolean) => {
		clearTimeout(relaxing.current);
		setPanels((now) => ({ ...now, [panel]: (on ?? now[panel] === "closed") ? "open" : "closed" }));
	}, []);

	/** Opens it until `relax`, unless it was open already. */
	const spring = useCallback((panel: Panel) => {
		clearTimeout(relaxing.current);
		setPanels((now) => (now[panel] === "closed" ? { ...now, [panel]: "sprung" } : now));
	}, []);

	/** Closes, in a moment, what opened by itself. */
	const relax = useCallback((ms = RELAX_MS) => {
		clearTimeout(relaxing.current);
		relaxing.current = setTimeout(() => {
			setPanels(({ map, drawer }) => ({
				map: map === "sprung" ? "closed" : map,
				drawer: drawer === "sprung" ? "closed" : drawer,
			}));
		}, ms);
	}, []);

	useEffect(() => () => clearTimeout(relaxing.current), []);

	const isMapOpen = panels.map !== "closed";
	const isDrawerOpen = panels.drawer !== "closed";
	const latest = useRef({ isMapOpen, isDrawerOpen });
	useEffect(() => {
		latest.current = { isMapOpen, isDrawerOpen };
	});

	useEffect(() => {
		if (!isEnabled) return;
		/** Since when Alt is down, if it opened the map. */
		let heldSince: number | null = null;

		const onDown = (event: KeyboardEvent) => {
			const { target, key, repeat, ctrlKey, metaKey, defaultPrevented } = event;
			if (isWindowOpen()) return;
			if (key === "Alt") {
				// Or the browser would go to its menu
				event.preventDefault();
				if (repeat || ctrlKey) return;
				if (!latest.current.isMapOpen) heldSince = performance.now();
				return toggle("map");
			}
			if (heldSince !== null) {
				// Alt was part of a shortcut
				heldSince = null;
				return toggle("map", false);
			}
			const isTyping = target instanceof Element && target.closest("input, select, textarea");
			if (repeat || ctrlKey || metaKey || defaultPrevented || isTyping) return;
			if (key === "Escape") {
				if (latest.current.isMapOpen) toggle("map", false);
				else if (latest.current.isDrawerOpen) toggle("drawer", false);
				return;
			}
			const panel = PANEL_KEYS[key.toLowerCase()];
			if (panel && areSingleKeysOn()) toggle(panel);
		};
		const onUp = (event: KeyboardEvent) => {
			if (event.key !== "Alt") return;
			event.preventDefault();
			if (heldSince !== null && performance.now() - heldSince > TAP_MS) toggle("map", false);
			heldSince = null;
		};
		// Alt + Tab: it will not be seen going up
		const onBlur = () => {
			if (heldSince !== null) toggle("map", false);
			heldSince = null;
		};
		window.addEventListener("keydown", onDown);
		window.addEventListener("keyup", onUp);
		window.addEventListener("blur", onBlur);
		return () => {
			window.removeEventListener("keydown", onDown);
			window.removeEventListener("keyup", onUp);
			window.removeEventListener("blur", onBlur);
		};
	}, [isEnabled, toggle]);

	return useMemo(
		() => ({ isMapOpen, isDrawerOpen, isDrawerSprung: panels.drawer === "sprung", toggle, spring, relax }),
		[isMapOpen, isDrawerOpen, panels.drawer, toggle, spring, relax]
	);
};

export type PanelControls = ReturnType<typeof usePanels>;
