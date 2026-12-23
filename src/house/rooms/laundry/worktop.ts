import { defineObject } from "../../engine/defineObject";

/** Board over the machines, with room for four. `at` is the middle of its top. */
export const worktop = defineObject<{ width: number; wood: number }>((room, at, { width, wood }) => {
	const { x, y, z } = at;
	const depth = 1.65;
	room.block([width, 0.14, depth], room.materials.matte(wood, { roughness: 0.55 }), [x, y - 0.07, z], { surface: "wood" });
	const reach = width / 2 - 0.5;
	room.slotRow([x - reach, y + 0.01, z + 0.15], [x + reach, y + 0.01, z + 0.15], 4);
	return {};
});
