import type { Placement } from "./defineObject";
import type { Figure } from "./figures/figure";
import type { LiveRoom } from "./LiveRoom";
import type { Triple } from "./math";
import type { TextKey } from "./text";

export interface RoomBounds {
	left: number;
	right: number;
	/** The wall in front of the camera. */
	back: number;
	/** Where the room ends on the side of the camera. */
	front: number;
	height: number;
	/** In the open air, how far down the street is. What goes over the edge falls all the way before coming back. */
	drop?: number;
}

export interface RoomLook {
	exposure: number;
	/** Glow around lights; 0 turns it off. */
	bloom: number;
	/** Darkness of corners and contacts. */
	occlusion: number;
	/** Strength of the soft reflections. */
	reflections: number;
}

export interface RoomCameraSetup {
	position: Triple;
	target: Triple;
	fieldOfView: number;
	/** Screen proportion (width / height) at which the whole room fits. */
	fitsAt: number;
	/** How far it turns to each side, in radians. */
	turn: number;
	/** Lowest and highest tilt, in radians from the ceiling. */
	tilt: readonly [number, number];
}

/** What happens in the room where parcels are left. */
export interface Delivery {
	/** A parcel is brought, while the person watches. */
	arrive: (room: LiveRoom) => Promise<void>;
	/** The person opens it. @returns false if they gave up. */
	open: (room: LiveRoom, figure: Figure) => Promise<boolean>;
}

export interface RoomDefinition {
	title: TextKey;
	bounds: RoomBounds;
	background: number;
	look: RoomLook;
	camera: RoomCameraSetup;
	/** Points of interest where the view rests when it slides sideways, on tall screens. */
	stops: Readonly<Record<string, number>>;
	/** The stop shown on arrival. */
	firstStop: string;
	objects: readonly Placement[];
	/** Only in the room where parcels are left. */
	delivery?: Delivery;
}

/** Declares a room. See rooms/bedroom for the reference example. */
export const defineRoom = (definition: RoomDefinition): RoomDefinition => definition;
