import type { Raycaster } from "three";
import type { TextKey } from "../text";

/** A row of the table of records. */
export interface GameScore {
	/** Nobody's name when it belongs to whoever is playing. */
	name?: TextKey;
	points: number;
	/** The one just made. */
	isLatest?: boolean;
}

/** The buttons drawn on the machine's own screen. */
export type ScreenButton = "play" | "leave";

/** What the page has to say about the game. */
export interface GameView {
	isPlaying: boolean;
	/** It has already been played since coming to the machine. */
	isAgain: boolean;
	/** From most to fewest points. */
	scores: readonly GameScore[];
}

/** A game of jumping and ducking, played on something in the room. */
export interface GameControls {
	/** Always the same object until something changes. */
	view: () => GameView;
	/** Calls back when the view changes. @returns how to stop. */
	watch: (listener: () => void) => () => void;
	/** The button of the title screen, for those who do not point at it. */
	start: () => void;
	/** The scene has been pressed: a button on the machine's own screen, or anywhere else to jump. */
	press: (ray: Raycaster) => void;
	/** Lights up one of its buttons, when the keyboard is on it. */
	select: (button: ScreenButton | undefined) => void;
	/** @returns whether there is something to press there. */
	point: (ray: Raycaster) => boolean;
	jump: () => void;
	duck: () => void;
	/** The button to duck is let go. */
	rise: () => void;
	/** The person wants to stop playing. */
	leave: () => void;
}
