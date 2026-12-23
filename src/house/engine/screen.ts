import type { Sound } from "./sound";

/** Something of the room looked at so close that the page shows it, over the 3D. */
export interface Screen {
	id: ScreenId;
	sound: Sound;
	/** The person has seen enough. */
	close: () => void;
}

export type ScreenId = "telescope" | "about";
