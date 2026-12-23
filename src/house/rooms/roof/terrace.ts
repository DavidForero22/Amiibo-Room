import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { BoxGeometry, MeshStandardMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";
import { doorOpening } from "../../objects/door";

const WALL = { height: 1, thick: 0.4 };
/** The hut over the stairs. */
const HUT = { width: 3.4, height: 5, depth: 3.6 };
const BEYOND = 10;
/** Half the side of the street. Nothing can be thrown further. */
const STREET = 80;

interface TerraceOptions {
	wall: number;
	coping: number;
	roof: number;
	door: number;
}

/** Flat roof with a low wall around and a hut where the stairs come out. */
export const terrace = defineObject<TerraceOptions>((room, _at, { wall, coping, roof, door }) => {
	const { materials } = room;
	const { left, right, back, front, height, drop = 0 } = room.definition.bounds;
	const width = right - left + WALL.thick * 2;
	const middle = (left + right) / 2;
	const depth = front - back + WALL.thick + BEYOND;
	const map = materials.paint(256, 256, drawSlabs, [width / 3, depth / 3]);
	room.solid(new BoxGeometry(width, 0.4, depth), new MeshStandardMaterial({ map, roughness: 0.55 }), [middle, -0.2, back - WALL.thick + depth / 2], { surface: "floor" });
	// Things only stay on the part that is seen
	Object.assign(room.surfaces[room.surfaces.length - 1], { left, right, back, front });

	const plaster = materials.matte(wall);
	const stone = materials.matte(coping);
	const hole = doorOpening(door);
	const hutLeft = door - HUT.width / 2;
	const low = (size: [number, number, number], at: [number, number, number]) => {
		room.solid(new BoxGeometry(...size), plaster, at);
		room.solid(materials.box(size[0] + 0.14, 0.12, size[2] + 0.14, 0.02), stone, [at[0], WALL.height + 0.06, at[2]]);
	};
	const long = hutLeft - left + WALL.thick;
	low([long, WALL.height, WALL.thick], [left - WALL.thick + long / 2, WALL.height / 2, back - WALL.thick / 2]);
	for (const side of [left - WALL.thick / 2, right + WALL.thick / 2]) {
		low([WALL.thick, WALL.height, front - back], [side, WALL.height / 2, (front + back) / 2]);
	}

	const hut = (from: number, to: number, bottom: number, top: number) =>
		room.solid(new BoxGeometry(to - from, top - bottom, 0.4), plaster, [(from + to) / 2, (bottom + top) / 2, back - 0.2]);
	hut(hutLeft, hole.left, 0, HUT.height);
	hut(hole.right, hutLeft + HUT.width, 0, HUT.height);
	hut(hole.left, hole.right, hole.top, HUT.height);
	for (const x of [hutLeft + 0.1, hutLeft + HUT.width - 0.1]) {
		room.decor(new BoxGeometry(0.2, HUT.height, HUT.depth), plaster, [x, HUT.height / 2, back - HUT.depth / 2 - 0.2]);
	}
	room.block([HUT.width + 0.6, 0.18, HUT.depth + 0.9], materials.matte(roof), [door, HUT.height + 0.09, back - HUT.depth / 2 + 0.1], { corner: 0.02 });

	// Things can go over the low walls and down to the street, but not towards the person, nor onto the hut, where they could not be seen
	const guard = (size: [number, number, number], at: [number, number, number]) => room.collider(ColliderDesc.cuboid(size[0] / 2, size[1] / 2, size[2] / 2), at);
	guard([HUT.width, height, 0.4], [door, height / 2, back - 0.2]);
	guard([width, height, 0.4], [middle, height / 2, front + 0.2]);
	guard([width, 0.4, front - back], [middle, height + 0.2, (front + back) / 2]);
	room.collider(ColliderDesc.cuboid(STREET, 0.5, STREET), [middle, -drop - 0.5, 0]);
	return {};
});

const drawSlabs = (context: CanvasRenderingContext2D, size: number) => {
	const slab = size / 2;
	for (let i = 0; i < 4; i++) {
		const [x, y] = [(i % 2) * slab, Math.floor(i / 2) * slab];
		context.fillStyle = ["#8a6a5c", "#7f6054", "#846457", "#7a5b50"][i];
		context.fillRect(x, y, slab, slab);
		for (let spot = 0; spot < 40; spot++) {
			context.fillStyle = `rgba(30,16,14,${randomBetween(0.05, 0.2)})`;
			context.fillRect(x + randomBetween(0, slab), y + randomBetween(0, slab), 3, 2);
		}
		context.strokeStyle = "#4a3630";
		context.lineWidth = 4;
		context.strokeRect(x, y, slab, slab);
	}
};
