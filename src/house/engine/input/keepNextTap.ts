/**
 * A quick stroke is a fling to the browser even where nothing scrolls, and a tap
 * right after it, on whatever button, would only stop it. This keeps the browser
 * out of the strokes that begin on the element; its pointer events still come.
 * @returns how to undo it.
 */
export const keepNextTap = (element: HTMLElement) => {
	const keep = (event: TouchEvent) => event.preventDefault();
	element.addEventListener("touchstart", keep, { passive: false });
	return () => element.removeEventListener("touchstart", keep);
};
