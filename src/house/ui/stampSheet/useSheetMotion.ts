import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useMotion } from "../../../context/MotionContext";

const MOVE = { duration: 460, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };

/** The size of an element, from before it is first painted. */
export const useSizeOf = (element: RefObject<HTMLElement | null>) => {
	const [size, setSize] = useState({ width: 0, height: 0 });
	useLayoutEffect(() => {
		const { current } = element;
		if (!current) return;
		// Not the content: a scrollbar would change it
		const observer = new ResizeObserver(() => setSize({ width: current.offsetWidth, height: current.offsetHeight }));
		observer.observe(current);
		return () => observer.disconnect();
	}, [element]);
	return size;
};

/**
 * When the stamps change places, each one travels to its own.
 * @returns what has to be called right before they change.
 */
export const useReordering = (sheet: RefObject<HTMLElement | null>) => {
	const { reduceMotion } = useMotion();
	const before = useRef<Map<Element, DOMRect> | null>(null);

	// After every render: only the one that follows the call finds something
	useLayoutEffect(() => {
		const places = before.current;
		before.current = null;
		if (!places || !sheet.current) return;
		const cells = [...sheet.current.children];
		cells.forEach((cell) => cell.getAnimations().forEach((animation) => animation.cancel()));
		// First all the measuring, so that the page is only laid out once
		const now = cells.map((cell) => cell.getBoundingClientRect());
		cells.forEach((cell, i) => {
			const from = places.get(cell);
			const to = now[i];
			if (!from) cell.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
			else if (from.x !== to.x || from.y !== to.y || from.width !== to.width) {
				cell.animate(
					[
						{ transformOrigin: "0 0", transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width})` },
						{ transformOrigin: "0 0", transform: "none" },
					],
					MOVE
				);
			}
		});
	});

	return useCallback(() => {
		if (reduceMotion || !sheet.current) return;
		before.current = new Map([...sheet.current.children].map((cell) => [cell, cell.getBoundingClientRect()]));
	}, [sheet, reduceMotion]);
};
