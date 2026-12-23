import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";

interface CounterOptions {
	width: number;
	height: number;
	depth: number;
	wood: number;
	top: number;
	bottles: readonly number[];
}

/** Long wet bench with a shelf of chemicals underneath. */
export const counter = defineObject<CounterOptions>((room, { x, y, z }, { width, height, depth, wood, top, bottles }) => {
	const { materials } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	room.block([width, 0.14, depth], materials.matte(top, { roughness: 0.55 }), [x, y + height - 0.07, z], { surface: "wood", corner: 0.02 });
	room.block([width - 0.2, 0.08, depth - 0.3], timber, [x, y + 0.4, z], { surface: "wood", corner: 0.02 });
	for (const part of [-0.5, 0, 0.5]) {
		room.block([0.14, height - 0.14, depth - 0.2], timber, [x + part * (width - 0.2), y + (height - 0.14) / 2, z], { corner: 0.02 });
	}
	for (let i = 0; i < 12; i++) {
		const across = x + ((i + 0.5) / 12 - 0.5) * (width - 0.8);
		if (Math.abs(across - x) < 0.2) continue;
		const tall = randomBetween(0.36, 0.56);
		const glass = materials.plastic(bottles[i % bottles.length]);
		room.decor(materials.cylinder(0.13, 0.13, tall, 12), glass, [across, y + 0.44 + tall / 2, z + 0.2]);
		room.decor(materials.cylinder(0.05, 0.06, 0.13, 10), glass, [across, y + 0.5 + tall, z + 0.2]);
	}
	return {};
});
