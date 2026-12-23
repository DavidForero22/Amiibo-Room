import type { TextKey } from "../text";

/** A game with a single button, played on something in the room. */
export interface GameControls {
	/** What its button does. */
	label: TextKey;
	press: () => void;
	/** The person wants to stop playing. */
	leave: () => void;
}
