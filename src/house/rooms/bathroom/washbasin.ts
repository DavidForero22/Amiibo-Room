import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { LatheGeometry, Vector2 } from "three";
import { defineObject } from "../../engine/defineObject";

const DEPTH = 1.5;

interface WashbasinOptions {
	width: number;
	/** Height of the top. */
	height: number;
	cabinet: number;
	top: number;
	bowl: number;
	knob: number;
}

/** Cabinet with a bowl on it, and room for one figure on each side. `at` is the middle of its base. */
export const washbasin = defineObject<WashbasinOptions>((room, at, { width, height, cabinet, top, bowl, knob }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const paint = materials.matte(cabinet, { roughness: 0.5 });
	const brass = materials.plastic(knob, { metalness: 0.6 });

	room.block([width - 0.16, height - 0.3, DEPTH - 0.15], paint, [x, y + (height - 0.3) / 2 + 0.15, z]);
	room.block([width, 0.15, DEPTH], materials.plastic(top, { roughness: 0.3 }), [x, y + height - 0.075, z], { surface: "floor" });
	for (const side of [-1, 1]) {
		room.decor(materials.box(width / 2 - 0.22, height - 0.6, 0.06, 0.03), paint, [x + (side * width) / 4, y + height / 2, z + DEPTH / 2 - 0.06]);
		room.decor(materials.cylinder(0.05, 0.05, 0.08, 14), brass, [x + side * 0.2, y + height * 0.6, z + DEPTH / 2], {
			rotation: [Math.PI / 2, 0, 0],
		});
	}

	const profile = [[0, 0], [0.32, 0], [0.55, 0.16], [0.62, 0.36], [0.56, 0.36], [0.48, 0.18], [0.28, 0.07], [0, 0.06]];
	room.decor(
		new LatheGeometry(profile.map(([radius, up]) => new Vector2(radius, up)), 36),
		materials.plastic(bowl, { roughness: 0.2 }), [x, y + height, z + 0.12]
	);
	room.collider(ColliderDesc.cylinder(0.18, 0.6), [x, y + height + 0.18, z + 0.12]);
	for (const side of [-1, 1]) {
		const spot = x + side * (width / 2 - 0.45);
		room.slotRow([spot, y + height + 0.01, z + 0.1], [spot, y + height + 0.01, z + 0.1], 1);
	}
	return {};
});
