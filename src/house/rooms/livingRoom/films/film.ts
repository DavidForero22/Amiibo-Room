import type { TextKey } from "../../../engine/text";
import type { Orchestra } from "./orchestra";

/** Films are drawn on the screen of the television, in its own pixels. */
export { SCREEN_SIZE } from "../televisionPicture";

export type Context = CanvasRenderingContext2D;

export interface Projection {
	/** Leaves out the flashes and the shaking. */
	isCalm: boolean;
	/** From 0 to 1, different each time round: some films do not always end alike. */
	luck: number;
	text: (key: TextKey) => string;
}

/** A film with its tape. It has to end where it starts, because it is shown over and over. */
export interface Film {
	id: "duck" | "duel" | "workout" | "bridge";
	/** The name of its tape. */
	label: TextKey;
	/** In seconds. */
	length: number;
	/** The colours of its tape. */
	shell: number;
	sticker: number;
	/** The moment printed on its sticker, in seconds. */
	still: number;
	/** What it lights the room with. */
	glow: number;
	/** How big the place it was recorded in sounds. */
	echo?: number;
	draw: (context: Context, seconds: number, projection: Projection) => void;
	/** Writes down what is heard, all at once. */
	score: (play: Orchestra) => void;
}
