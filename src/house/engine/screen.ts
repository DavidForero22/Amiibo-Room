import type { Sound } from "./sound";

/** Something of the room that is touched from its screen. Points are pixels of the window. */
export interface TouchSurface {
	point: (x: number, y: number, isPressed: boolean) => void;
	lift: () => void;
	/** Does by itself what fingers do, for the keyboard. */
	write: () => void;
}

/** Something of the room looked at so close that the page shows it, over the 3D. */
export interface Screen {
	id: ScreenId;
	sound: Sound;
	/** The person has seen enough. */
	close: () => void;
	/** It is about to close: what it covered has to be drawn behind it again. */
	uncover?: () => void;
	surface?: TouchSurface;
}

export type ScreenId = "telescope" | "about" | "mirror";
