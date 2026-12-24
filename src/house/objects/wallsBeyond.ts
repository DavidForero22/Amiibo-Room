import { PlaneGeometry, type Material } from "three";
import type { LiveRoom } from "../engine/LiveRoom";

/** Floor, ceiling and side walls go on towards the camera so their edges are never seen. */
export const BEYOND = 12;

interface WallsBeyondOptions {
	bottom: number;
	top: number;
	/** How far it stands out from the wall. */
	out?: number;
	/** Length of wall that one turn of the texture coordinates covers. */
	covers?: number;
}

/**
 * The side walls, or something along them, from the front of the room on. Very
 * wide screens see that far. Only the inside is drawn: turning the view can take
 * the camera out through them.
 */
export const wallsBeyond = (room: LiveRoom, material: Material, { bottom, top, out = 0, covers = BEYOND }: WallsBeyondOptions) => {
	const { left, right, front } = room.definition.bounds;
	for (const [x, side] of [[left + out, 1], [right - out, -1]]) {
		const plane = new PlaneGeometry(BEYOND, top - bottom);
		// The pattern goes on from where the wall left it
		const { uv } = plane.attributes;
		for (let i = 0; i < uv.count; i++) {
			const along = (uv.getX(i) * BEYOND) / covers;
			uv.setX(i, side > 0 ? along - BEYOND / covers : 1 + along);
		}
		room.decor(plane, material, [x, (bottom + top) / 2, front + BEYOND / 2], {
			castShadow: false, rotation: [0, (side * Math.PI) / 2, 0],
		});
	}
};
