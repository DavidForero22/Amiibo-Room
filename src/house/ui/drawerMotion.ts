/** A point of the window. */
export interface Point {
	x: number;
	y: number;
}

/** A figure flies into the drawer for this long before it is seen inside. */
const FLIGHT_MS = 400;
const DROP = "cubic-bezier(0.3, 0, 0.5, 1)";
/** How far below the edge of the drawer the feet of a figure are when it is all hidden by it. */
const DEPTH = 120;

/** Where a figure goes in or comes out, right behind the front of the drawer. By default, by the first slot. */
export const mouthOf = (drawer: HTMLElement, id?: string): Point => {
	const slot = id ? drawer.querySelector(`[data-figure="${CSS.escape(id)}"]`) : drawer.querySelector("li");
	const { left, width } = (slot ?? drawer).getBoundingClientRect();
	const { top } = drawer.getBoundingClientRect();
	// It may be under the window, if the drawer is closed
	return { x: left + width / 2, y: top + DEPTH };
};

/** Pictures leave their slots upwards, where the figures themselves take over. */
export const rise = (pictures: readonly HTMLElement[]) =>
	pictures.map((picture, i) =>
		picture.animate(
			[{}, { opacity: 1, offset: 0.6 }, { opacity: 0, transform: "translateY(-90px) scale(1.15)" }],
			{ duration: 190, delay: i * 25, easing: "ease-in", fill: "forwards" }
		)
	);

/** A picture falls into its slot, from where it was let go or from above, after flying there. */
export const dropIn = (picture: HTMLElement, from?: Point) => {
	const { left, top, width, height } = picture.getBoundingClientRect();
	const start = from
		? `translate(${from.x - left - width / 2}px, ${from.y - top - height / 2}px) scale(1.2)`
		: "translateY(-70px) scale(1.15)";
	picture.animate(
		[
			{ transform: start, opacity: from ? 1 : 0, easing: DROP },
			{ transform: "scale(1.06, 0.9)", opacity: 1, offset: 0.62, easing: "ease-out" },
			{ transform: "translateY(-5px)", offset: 0.8, easing: "ease-in" },
			{ transform: "none" },
		],
		{ duration: from ? 380 : 340, delay: from ? 0 : FLIGHT_MS, fill: "backwards" }
	);
};

/** A picture moves over to its new slot, from `x` and `y` pixels away. */
export const shift = (picture: HTMLElement, { x, y }: Point) => {
	picture.animate({ transform: [`translate(${x}px, ${y}px)`, "none"] }, { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
};
