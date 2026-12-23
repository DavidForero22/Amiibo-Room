import { defineObject } from "../../engine/defineObject";

/** Height of its floor, where the door and the parcel stand. */
export const PORCH_FLOOR = 0.32;

const SIZE = { width: 5.4, depth: 2.9 };
const ROOF = 4.95;

interface PorchOptions {
	wood: number;
	trim: number;
	roof: number;
}

/** Covered step in front of the door, with a doormat. It has no lamp: it would dazzle whoever comes out of the parcel. */
export const porch = defineObject<PorchOptions>((room, at, { wood, trim, roof }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const paint = materials.matte(trim, { roughness: 0.55 });
	const middle = z + SIZE.depth / 2;

	room.block([SIZE.width, PORCH_FLOOR, SIZE.depth], timber, [x, y + PORCH_FLOOR / 2, middle], {
		surface: "wood", corner: 0.04,
	});
	room.block([2.6, PORCH_FLOOR / 2, 0.6], timber, [x, y + PORCH_FLOOR / 4, z + SIZE.depth + 0.3], { corner: 0.03 });
	for (const side of [-1, 1]) {
		const post = x + side * (SIZE.width / 2 - 0.2);
		room.block([0.24, ROOF - PORCH_FLOOR, 0.24], paint, [post, (ROOF + PORCH_FLOOR) / 2, z + SIZE.depth - 0.25]);
		room.block([0.14, 0.14, SIZE.depth - 0.5], paint, [post, PORCH_FLOOR + 1.15, middle - 0.1], { corner: 0.03 });
		for (let i = 1; i < 6; i++) {
			room.decor(materials.box(0.09, 1.1, 0.09, 0.02), paint, [post, PORCH_FLOOR + 0.55, z + i * 0.42]);
		}
	}
	room.decor(materials.box(SIZE.width + 0.4, 0.24, 0.2, 0.03), paint, [x, ROOF, z + SIZE.depth - 0.1]);
	room.decor(materials.box(SIZE.width + 0.9, 0.18, SIZE.depth + 0.7, 0.04), materials.matte(roof, { roughness: 0.7 }), [
		x, ROOF + 0.32, middle + 0.1,
	], { rotation: [0.13, 0, 0] });

	room.decor(materials.box(2.1, 0.05, 1.25, 0.02), materials.matte(0x4a5a4c), [x, y + PORCH_FLOOR + 0.02, z + 1.5]);
	return {};
});
