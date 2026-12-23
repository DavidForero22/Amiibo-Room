import { PointLight } from "three";
import { defineObject } from "../engine/defineObject";
import { buildBooks } from "./books";
import type { Surface } from "../engine/surfaces";

const DEPTH = 1.15;
const BOARD = 0.14;

interface ShelfOptions {
	width: number;
	/** Height of each board, from bottom to top. */
	boards: readonly number[];
	/** Figures that fit on each board. */
	perBoard: number;
	wood: number;
	backing: number;
	light: number;
	/** Figures the collection needs before its light works. */
	litAt: number;
	/** How strong its lamp is, for dim or bright rooms. */
	strength?: number;
	/** Colours of the books at the back of each board. */
	books?: readonly number[];
}

interface ShelfApi {
	/** Its boards, from bottom to top. */
	boards: readonly Surface[];
}

/** Bookcase with a strip of light under each board. Tap it to switch the light. */
export const shelf = defineObject<ShelfOptions, ShelfApi>((room, at, { width, boards, perBoard, wood, backing, light, litAt, strength = 1, books }) => {
	const { materials } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const strip = materials.glow(light, 2.4);
	const height = boards[boards.length - 1];
	const { x, y, z } = at;

	const back = room.block(
		[width, height, 0.12], materials.matte(backing, { roughness: 0.6 }), [x, y + height / 2, z - DEPTH / 2 + 0.06]
	);
	const pieces = [back];
	for (const side of [-1, 1]) {
		pieces.push(room.block([0.14, height, DEPTH], timber, [x + (side * width) / 2, y + height / 2, z]));
	}
	const tops = boards.map((board, i) => {
		pieces.push(room.block([width, BOARD, DEPTH], timber, [x, y + board, z], { surface: "wood" }));
		const surface = room.surfaces.at(-1)!;
		const top = y + board + BOARD / 2 + 0.01;
		const reach = width / 2 - 0.62;
		room.slotRow([x - reach, top, z + 0.05], [x + reach, top, z + 0.05], perBoard);
		if (i > 0) {
			room.decor(materials.box(width - 0.3, 0.035, 0.05, 0.01), strip, [x, y + board - 0.09, z + 0.48], {
				castShadow: false,
			});
		}
		return surface;
	});

	if (books) {
		buildBooks(room, books, boards.slice(0, -1).map((board) => ({
			from: x - width / 2 + 0.1, to: x + width / 2 - 0.1, y: y + board + BOARD / 2, z: z - 0.3,
		})));
	}

	const lamp = new PointLight(light, 30 * strength, 9, 1.5);
	lamp.position.set(x, y + height * 0.56, z + 3.6);
	const label = "house.objects.shelfLight";
	const power = room.lamp({ lights: [lamp], glows: [strip], litAt, label });

	return {
		label,
		touch: pieces,
		isLocked: () => !power.works,
		onTap: () => room.tapLamp(power),
		api: { boards: tops },
	};
});
