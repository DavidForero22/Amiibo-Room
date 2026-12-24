import { defineObject } from "../../engine/defineObject";
import { wallsBeyond } from "../../objects/wallsBeyond";

interface WallBandOptions {
	/** It starts here on the back wall, to leave room for the doors on its left. */
	from: number;
	height: number;
	color: number;
	line: number;
}

/** Gloss paint halfway up the walls, as in any basement. */
export const wallBand = defineObject<WallBandOptions>((room, _at, { from, height, color, line }) => {
	const { left, right, back, front } = room.definition.bounds;
	const { materials } = room;
	const paint = materials.plastic(color);
	const edge = materials.plastic(line);
	const [width, depth, middle] = [right - from, front - back, (front + back) / 2];
	for (const [tall, y, thick, material] of [[height, height / 2, 0.03, paint], [0.09, height + 0.045, 0.035, edge]] as const) {
		room.decor(materials.box(width, tall, thick, 0.01), material, [from + width / 2, y, back + thick / 2]);
		for (const [x, side] of [[left, 1], [right, -1]]) {
			room.decor(materials.box(thick, tall, depth, 0.01), material, [x + (side * thick) / 2, y, middle]);
		}
		wallsBeyond(room, material, { bottom: y - tall / 2, top: y + tall / 2, out: thick });
	}
	return {};
});
