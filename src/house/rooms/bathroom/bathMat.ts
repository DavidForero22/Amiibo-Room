import { defineObject } from "../../engine/defineObject";

/** Thick mat with two stripes. Figures can stand on it. */
export const bathMat = defineObject<{ width: number; color: number; stripe: number }>((room, at, { width, color, stripe }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const depth = 1.7;
	room.block([width, 0.1, depth], materials.matte(color, { roughness: 1 }), [x, y + 0.05, z], { surface: "soft", corner: 0.05 });
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.14, 0.012, depth - 0.1, 0.005), materials.matte(stripe, { roughness: 1 }), [x + side * (width / 2 - 0.25), y + 0.105, z]);
	}
	room.slotRow([x - width / 4, y + 0.11, z], [x + width / 4, y + 0.11, z], 2);
	return {};
});
