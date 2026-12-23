import type { Vector3 } from "three";
import type { TextKey } from "./text";

export type Side = "left" | "right" | "up" | "down" | "out" | "in";

/** Light bulbs over a closed door, to show how close it is to opening. */
export const DOOR_BULBS = 6;

/** What a room knows of a door: the rest is the business of the house. */
export interface Passage {
	side: Side;
	/** Name of the room behind it. */
	name: TextKey;
	/** Name of the door itself, for the keyboard. */
	label: TextKey;
	isOpen: boolean;
	/** Open, but never crossed. */
	isNew: boolean;
	/** Nobody else fits in the room behind it. */
	isFull: boolean;
	/** Bulbs that are lit, or null if it has none. */
	bulbs: number | null;
	/** Figures still needed to open it. */
	missing: number;
}

/** How a door object lets the engine use it. */
export interface Doorway {
	/** In front of the middle of the door. */
	front: Vector3;
	/** Which way the room is from it, with length 1. */
	inwards: Vector3;
	swing: (open: boolean) => Promise<void>;
}
