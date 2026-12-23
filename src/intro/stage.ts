import { clamp } from "./easing";

/**
 * What the scene draws on: a drawing over the name. The drawing is measured in
 * units, so that the van keeps its size next to the screen.
 */
export interface Stage {
	/** The screen, in pixels. */
	screen: { width: number; height: number };
	/** Pixels per unit. */
	scale: number;
	/** The screen, in units. */
	width: number;
	height: number;
	isTall: boolean;
	name: HTMLElement;
	drawing: SVGSVGElement;
	/** Shows the page between two heights, in pixels. */
	open: (top: number, bottom: number) => void;
}

export const createStage = (cover: HTMLElement): Stage => {
	const drawing = cover.querySelector("svg")!;
	const name = cover.querySelector<HTMLElement>(".intro-name")!;
	const { clientWidth: width, clientHeight: height } = cover;
	const isTall = width < height;
	const scale = isTall ? width / 440 : clamp(width / 820, 0.5, 2);
	drawing.setAttribute("viewBox", `0 0 ${width / scale} ${height / scale}`);
	name.removeAttribute("style");
	cover.style.removeProperty("clip-path");
	const open = (top: number, bottom: number) => {
		// Around the cover and, down its left side, around what it leaves in sight
		cover.style.clipPath = `polygon(0 0, 100% 0, 100% ${top}px, 0 ${top}px, 0 ${bottom}px, 100% ${bottom}px, 100% 100%, 0 100%)`;
	};
	return { screen: { width, height }, scale, width: width / scale, height: height / scale, isTall, drawing, name, open };
};
