import { defineObject } from "../engine/defineObject";

interface BenchOptions {
	width: number;
	wood: number;
	seat: number;
}

/** Low bench with room for three. */
export const bench = defineObject<BenchOptions>((room, at, { width, wood, seat }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const height = 0.75;
	room.block([width, 0.13, 1.1], materials.matte(seat, { roughness: 0.55 }), [x, y + height, z], { surface: "wood" });
	for (const side of [-1, 1]) {
		room.block([0.13, height - 0.06, 0.95], materials.matte(wood, { roughness: 0.55 }), [
			x + side * (width / 2 - 0.3), y + (height - 0.06) / 2, z,
		]);
	}
	const top = y + height + 0.08;
	const reach = width / 2 - 0.55;
	room.slotRow([x - reach, top, z], [x + reach, top, z], 3);
	return {};
});

/** Round stool: a small stage for one. */
export const stool = defineObject<{ legs: number; seat: number }>((room, at, { legs, seat }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const height = 0.85;
	room.solid(materials.cylinder(0.56, 0.54, 0.16), materials.plastic(seat), [x, y + height, z], {
		round: true, surface: "plastic",
	});
	for (let i = 0; i < 3; i++) {
		const angle = (i / 3) * Math.PI * 2 + 0.5;
		room.decor(materials.cylinder(0.05, 0.05, height - 0.05, 10), materials.matte(legs, { roughness: 0.55 }), [
			x + Math.cos(angle) * 0.36, y + (height - 0.05) / 2, z + Math.sin(angle) * 0.36,
		]);
	}
	room.slotRow([x, y + height + 0.09, z], [x, y + height + 0.09, z], 1);
	return {};
});
