import type { Stage } from "./stage";

const LINES = { wide: ["Amiibo Room"], tall: ["Amiibo", "Room"] };

/** Waits for the letters of the name, but not forever. */
export const nameFont = () =>
	Promise.race([document.fonts.load('850 90px "Anybody Variable"'), new Promise((done) => setTimeout(done, 1500))]);

export interface Name {
	width: number;
	height: number;
	letters: HTMLElement[];
	/** Changes its size, in pixels. */
	resize: (size: number) => void;
	/** Puts its top left corner there, in pixels. */
	place: (left: number, top: number) => void;
}

/** The name of the site, letter by letter: in one line, or in two on a tall screen. */
export const writeName = ({ name, isTall }: Stage, size: number): Name => {
	name.replaceChildren(
		...(isTall ? LINES.tall : LINES.wide).map((words) => {
			const line = document.createElement("div");
			line.append(
				...[...words].map((character) => {
					if (character === " ") return "\u00a0";
					const letter = document.createElement("i");
					letter.textContent = character;
					return letter;
				})
			);
			return line;
		})
	);
	const resize = (size: number) => (name.style.fontSize = `${size}px`);
	resize(size);
	return {
		get width() {
			return name.offsetWidth;
		},
		get height() {
			return name.offsetHeight;
		},
		letters: [...name.querySelectorAll("i")],
		resize,
		place: (left, top) => {
			name.style.left = `${left}px`;
			name.style.top = `${top}px`;
		},
	};
};
