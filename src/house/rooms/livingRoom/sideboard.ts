import { defineObject } from "../../engine/defineObject";

interface SideboardOptions {
	width: number;
	height: number;
	wood: number;
	doors: number;
	legs: number;
}

/** Long low cabinet on thin legs. */
export const sideboard = defineObject<SideboardOptions>((room, { x, y, z }, { width, height, wood, doors, legs }) => {
	const { materials } = room;
	const depth = 1.45;
	const lift = 0.32;
	const tall = height - lift;
	const timber = materials.matte(wood, { roughness: 0.55 });
	room.block([width, tall, depth], timber, [x, y + lift + tall / 2, z], { surface: "wood", corner: 0.03 });
	const panel = (width - 0.2) / 3;
	for (const i of [-1, 0, 1]) {
		const middle = x + i * panel;
		room.decor(materials.box(panel - 0.05, tall - 0.18, 0.05, 0.015), materials.matte(doors, { roughness: 0.55 }), [
			middle, y + lift + tall / 2, z + depth / 2,
		]);
		room.decor(materials.box(0.05, 0.26, 0.05, 0.015), materials.matte(legs, { roughness: 0.55 }), [
			middle + panel / 2 - 0.14, y + lift + tall / 2, z + depth / 2 + 0.04,
		]);
	}
	for (const side of [-1, 1]) {
		for (const edge of [-1, 1]) {
			room.decor(materials.cylinder(0.06, 0.04, lift, 10), materials.matte(legs, { roughness: 0.55 }), [
				x + side * (width / 2 - 0.3), y + lift / 2, z + edge * 0.5,
			]);
		}
	}
	return {};
});
