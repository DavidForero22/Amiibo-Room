import type { Object3D, Vector3 } from "three";
import { vec, type Triple } from "./math";
import type { Item, ItemKind } from "./Item";
import type { LiveRoom } from "./LiveRoom";
import type { TextKey } from "./text";

/** What an object answers to. Each one implements only what it needs. */
export interface ObjectParts<Api = undefined> {
	/** Translated name, for the keyboard and screen readers. Needed with `onTap` and `onDropped`. */
	label?: TextKey;
	/** The meshes that react to a tap or to something let go over them. */
	touch?: Object3D[];
	onTap?: () => void;
	/** What is outlined under the pointer, if it is not the same as `touch`. */
	outline?: Object3D[];
	/** It cannot be used yet: its outline is grey. */
	isLocked?: () => boolean;
	/** A figure was let go over it. @returns false to send it back where it was. */
	onDropped?: (item: Item) => boolean;
	/** What it takes with `onDropped`, if it is not figures. */
	receives?: ItemKind;
	/** Where it waits while it is held over the object. */
	dropPoint?: Vector3;
	/** Every frame, with the seconds since the last one. */
	onFrame?: (dt: number) => void;
	/** What other objects of the same room can ask of it, through `room.get`. */
	api?: Api;
}

export interface ObjectDefinition<Options, Api = undefined> {
	build: (room: LiveRoom, at: Vector3, options: Options) => ObjectParts<Api>;
}

export interface Placement {
	definition: ObjectDefinition<never, unknown>;
	build: (room: LiveRoom) => ObjectParts<unknown>;
}

/** Declares a piece of furniture or a prop. It is built once per visit to the room. */
export const defineObject = <Options = object, Api = undefined>(
	build: ObjectDefinition<Options, Api>["build"]
): ObjectDefinition<Options, Api> => ({ build });

/** Puts an object in a room: `place(shelf, { at: [-2.5, 0, -3.4], width: 5 })`. */
export const place = <Options, Api>(
	definition: ObjectDefinition<Options, Api>,
	{ at = [0, 0, 0], ...options }: { at?: Triple } & Options
): Placement => ({
	definition: definition as ObjectDefinition<never, unknown>,
	build: (room) => definition.build(room, vec(...at), options as Options),
});
