import { PointLight } from "three";
import { defineObject } from "../engine/defineObject";
import type { TextKey } from "../engine/text";

const DEPTH = 1;
const THICK = 0.13;
const GAP = 1.64;

interface WallShelfOptions {
	width: number;
	/** How many boards, going up from the first. */
	boards: number;
	/** Figures that fit on each board. */
	perBoard: number;
	wood: number;
	light: number;
	/** Figures the collection needs before its light works. */
	litAt: number;
	/** How strong its lamp is, for dim or bright rooms. */
	strength?: number;
	label: TextKey;
}

interface WallShelfApi {
	isLit: () => boolean;
}

/** Boards on the wall with a strip of light under them. `at` is the middle of the lowest one, on the wall. */
export const wallShelf = defineObject<WallShelfOptions, WallShelfApi>((room, at, { width, boards, perBoard, wood, light, litAt, strength = 1, label }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const strip = materials.glow(light, 2.2);
	const planks = Array.from({ length: boards }, (_, i) => {
		const height = y + i * GAP;
		const plank = room.block([width, THICK, DEPTH], timber, [x, height, z + DEPTH / 2], { surface: "wood" });
		const top = height + THICK / 2 + 0.01;
		const reach = width / 2 - 0.62;
		room.slotRow([x - reach, top, z + 0.52], [x + reach, top, z + 0.52], perBoard);
		room.decor(materials.box(width - 0.3, 0.035, 0.06, 0.01), strip, [x, height - 0.085, z + 0.85], { castShadow: false });
		for (const side of [-1, 1]) {
			room.decor(materials.box(0.07, 0.3, 0.6, 0.02), timber, [x + side * (width / 2 - 0.2), height - 0.2, z + 0.31]);
		}
		return plank;
	});

	const lamp = new PointLight(light, 13 * strength, 7, 1.5);
	lamp.position.set(x, y + 0.9, z + 2.5);
	const power = room.lamp({ lights: [lamp], glows: [strip], litAt, label });
	return {
		label,
		touch: planks,
		isLocked: () => !power.works,
		onTap: () => room.tapLamp(power),
		api: { isLit: () => power.on },
	};
});
