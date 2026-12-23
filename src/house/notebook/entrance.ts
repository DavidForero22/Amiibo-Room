/** The pieces of the notebook that move on their own. */
export interface NotebookParts {
	dialog: HTMLElement;
	pad: HTMLElement;
	/** Sticks out from under the sheets. */
	tab: HTMLElement;
	/** Buttons around the pad. */
	controls: readonly HTMLElement[];
}

const AT_REST = "translate3d(0, 0, 0) rotateX(7deg) rotateZ(-0.8deg)";
const CLEAR = "rgb(7 7 13 / 0)";
const ENTER = 860;
const LEAVE = 440;

/** When the pad is still enough to start writing on it, in milliseconds. */
export const ARRIVAL = 520;

/** The pad comes up as if thrown on the desk: it goes a bit too far, drops and settles. */
export const enter = ({ dialog, pad, tab, controls }: NotebookParts) => {
	dialog.animate({ backgroundColor: [CLEAR, "rgb(7 7 13 / 0.78)"] }, { duration: 420, easing: "ease-out" });
	pad.animate(
		[
			{ transform: "translate3d(7em, 105vh, 0) rotateX(-38deg) rotateZ(17deg)", easing: "cubic-bezier(0.2, 0.7, 0.35, 1)" },
			{ transform: "translate3d(-0.3em, -1.3em, 3em) rotateX(17deg) rotateZ(-3.6deg)", offset: 0.56, easing: "ease-in-out" },
			{ transform: "translate3d(0, 0.25em, 0) rotateX(4deg) rotateZ(0.3deg)", offset: 0.8, easing: "ease-in-out" },
			{ transform: AT_REST },
		],
		{ duration: ENTER },
	);
	tab.animate({ translate: ["var(--tucked)", "0 0"] }, {
		duration: 380, delay: ENTER * 0.8, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)", fill: "backwards",
	});
	controls.forEach((control, i) =>
		control.animate({ opacity: [0, 1], translate: ["0 14px", "0 0"] }, {
			duration: 300, delay: 360 + i * 60, easing: "ease-out", fill: "backwards",
		}));
};

/** It is picked up and dropped out of sight. */
export const leave = async ({ dialog, pad, controls }: NotebookParts) => {
	const timing = { duration: LEAVE, fill: "forwards" } as const;
	controls.forEach((control) => control.animate({ opacity: 0 }, { ...timing, duration: 140 }));
	dialog.animate({ backgroundColor: CLEAR }, { ...timing, easing: "ease-in" });
	await pad.animate(
		[
			{ transform: AT_REST, easing: "ease-out" },
			{ transform: "translate3d(-0.2em, -1.1em, 2em) rotateX(13deg) rotateZ(-3deg)", offset: 0.3, easing: "cubic-bezier(0.55, 0, 0.9, 0.6)" },
			{ transform: "translate3d(6em, 105vh, 0) rotateX(-32deg) rotateZ(15deg)" },
		],
		timing,
	).finished;
};
