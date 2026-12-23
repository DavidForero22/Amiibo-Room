import { CircleGeometry, MeshStandardMaterial } from "three";
import { defineObject } from "../engine/defineObject";

const RADIUS = 1.55;
const HEIGHT = 0.77;

interface CoffeeTableOptions {
	top: number;
	legs: number;
	/** Colours of the rings, from the edge in. */
	rug: readonly string[];
}

/** Low round table on a ringed rug, with room for four. */
export const coffeeTable = defineObject<CoffeeTableOptions>((room, at, { top, legs, rug }) => {
	const { materials } = room;
	const { x, y, z } = at;

	const rings = materials.paint(512, 512, (context) => {
		rug.forEach((color, i) => {
			context.fillStyle = color;
			context.beginPath();
			context.arc(256, 256, 256 - i * 46, 0, Math.PI * 2);
			context.fill();
		});
	});
	room.decor(
		new CircleGeometry(3, 64).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: rings, roughness: 1 }),
		[x + 0.2, y + 0.012, z - 0.7], { castShadow: false }
	);

	room.solid(
		materials.cylinder(RADIUS, RADIUS, 0.14, 56), materials.matte(top, { roughness: 0.55 }), [x, y + 0.7, z],
		{ round: true, surface: "wood" }
	);
	for (let i = 0; i < 4; i++) {
		const angle = (i + 0.5) * (Math.PI / 2);
		room.solid(
			materials.cylinder(0.07, 0.05, 0.64, 12), materials.matte(legs, { roughness: 0.6 }),
			[x + Math.cos(angle) * 1.1, y + 0.32, z + Math.sin(angle) * 1.1], { round: true }
		);
	}
	const surface = y + HEIGHT + 0.01;
	room.slotRow([x - 0.8, surface, z + 0.4], [x + 0.8, surface, z + 0.4], 2);
	room.slotRow([x - 0.65, surface, z - 0.75], [x + 0.65, surface, z - 0.75], 2);
	return {};
});
