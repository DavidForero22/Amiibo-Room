import { MeshStandardMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";
import { wallsBeyond } from "../../objects/wallsBeyond";

const TILE = 0.5;
const THICK = 0.05;

interface WallTilesOptions {
	/** They start here on the back wall, to leave room for a door on its left. */
	from: number;
	height: number;
	color: string;
	grout: string;
	border: number;
}

/** Glazed tiles halfway up the walls, with a border on top. */
export const wallTiles = defineObject<WallTilesOptions>((room, _at, { from, height, color, grout, border }) => {
	const { left, right, back, front } = room.definition.bounds;
	const { materials } = room;
	const trim = materials.plastic(border);

	const face = (width: number) => {
		const map = materials.paint(256, 256, (context, size) => {
			const side = size / 4;
			context.fillStyle = grout;
			context.fillRect(0, 0, size, size);
			for (let i = 0; i < 16; i++) {
				const [x, y] = [(i % 4) * side, Math.floor(i / 4) * side];
				context.fillStyle = color;
				context.fillRect(x + 2, y + 2, side - 4, side - 4);
				context.fillStyle = `rgba(0,20,20,${randomBetween(0, 0.14)})`;
				context.fillRect(x + 2, y + 2, side - 4, side - 4);
			}
		}, [width / (TILE * 4), height / (TILE * 4)]);
		return new MeshStandardMaterial({ map, roughness: 0.28 });
	};

	const width = right - from;
	room.decor(materials.box(width, height, THICK, 0.01), face(width), [from + width / 2, height / 2, back + THICK / 2]);
	room.decor(materials.box(width, 0.12, 0.1, 0.03), trim, [from + width / 2, height + 0.06, back + 0.05]);
	const depth = front - back;
	const tiled = face(depth);
	for (const [x, side] of [[left, 1], [right, -1]]) {
		const z = (front + back) / 2;
		room.decor(materials.box(depth, height, THICK, 0.01), tiled, [x + (side * THICK) / 2, height / 2, z], { rotation: [0, Math.PI / 2, 0] });
		room.decor(materials.box(0.1, 0.12, depth, 0.03), trim, [x + side * 0.05, height + 0.06, z]);
	}
	wallsBeyond(room, tiled, { bottom: 0, top: height, out: THICK, covers: depth });
	wallsBeyond(room, trim, { bottom: height, top: height + 0.12, out: 0.1 });
	return {};
});
