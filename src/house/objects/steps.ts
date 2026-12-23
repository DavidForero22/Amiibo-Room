import { defineObject } from "../engine/defineObject";

const RISE = 1.08;
const DEPTH = 1;

interface StepsOptions {
	width: number;
	/** Figures that fit on each step. */
	perStep: number;
	wood: number;
	legs: number;
	/** How many, going up and back. */
	count?: number;
}

/** Wooden steps to show things on, like a flower stand. `at` is the middle of its back edge, on the floor. */
export const steps = defineObject<StepsOptions>((room, { x, y, z }, { width, perStep, wood, legs, count = 3 }) => {
	const { materials } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const frame = materials.matte(legs, { roughness: 0.55 });
	for (let i = 0; i < count; i++) {
		const height = RISE * (count - i) - 0.4;
		const middle = z + DEPTH * (i + 0.5);
		room.block([width, 0.12, DEPTH], timber, [x, y + height, middle], { surface: "wood", corner: 0.02 });
		for (const side of [-1, 1]) {
			room.block([0.12, height - 0.06, DEPTH - 0.1], frame, [x + side * (width / 2 - 0.15), y + (height - 0.06) / 2, middle], { corner: 0.02 });
		}
		room.decor(materials.box(width - 0.3, 0.1, 0.08, 0.02), frame, [x, y + height - 0.11, middle + DEPTH / 2 - 0.1]);
		const top = y + height + 0.07;
		const reach = width / 2 - 0.62;
		room.slotRow([x - reach, top, middle], [x + reach, top, middle], perStep);
	}
	return {};
});
