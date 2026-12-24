import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { BoxGeometry, MeshStandardMaterial, PlaneGeometry } from "three";
import { defineObject } from "../engine/defineObject";
import { randomBetween } from "../engine/math";
import { BEYOND, wallsBeyond } from "./wallsBeyond";

const THICK = 0.4;

export interface Opening {
	/** Along the wall, from the back to the front of the room. */
	from: number;
	to: number;
	bottom: number;
	top: number;
}

/** Hole in the back wall, for a window or a door. */
export interface BackOpening {
	left: number;
	right: number;
	bottom: number;
	top: number;
}

/** Two colours make a chequered floor; without them it is made of boards. */
type FloorColors = readonly [string, string];

interface RoomShellOptions {
	wall: number;
	trim: number;
	ceiling: number;
	/** Hole in the left wall for a window. */
	opening?: Opening;
	backOpenings?: readonly BackOpening[];
	tiles?: FloorColors;
}

/** Floorboards, walls and ceiling, with the size given by the room's bounds. */
export const roomShell = defineObject<RoomShellOptions>((room, _at, { wall, trim, ceiling, opening, backOpenings = [], tiles }) => {
	const { left, right, back, front, height } = room.definition.bounds;
	const { materials } = room;
	const width = right - left + THICK * 2;
	const depth = front - back + THICK;
	const centerX = (left + right) / 2;
	const centerZ = (front + back - THICK) / 2;
	const paint = materials.matte(wall);

	const pattern = tiles
		? materials.paint(512, 512, drawTiles(tiles), [width / 4, depth / 4])
		: materials.paint(512, 512, drawBoards, [2, 2]);
	const floor = new MeshStandardMaterial({ map: pattern, roughness: tiles ? 0.3 : 0.45 });
	room.solid(new BoxGeometry(width, THICK, depth), floor, [centerX, -THICK / 2, centerZ], { surface: "floor" });
	room.decor(
		new PlaneGeometry(width, BEYOND).rotateX(-Math.PI / 2), floor,
		[centerX, -0.005, front + BEYOND / 2]
	);

	const sideWall = (x: number, from: number, to: number, bottom: number, top: number) =>
		room.solid(new BoxGeometry(THICK, top - bottom, to - from), paint, [x, (bottom + top) / 2, (from + to) / 2]);

	const backWall = (from: number, to: number, bottom: number, top: number) => {
		if (to - from < 0.01 || top - bottom < 0.01) return;
		const middle = (from + to) / 2;
		room.solid(new BoxGeometry(to - from, top - bottom, THICK), paint, [middle, (bottom + top) / 2, back - THICK / 2]);
		if (bottom === 0) room.decor(materials.box(to - from, 0.35, 0.12), materials.matte(trim), [middle, 0.17, back + 0.05]);
	};
	let done = left - THICK;
	for (const hole of [...backOpenings].sort((a, b) => a.left - b.left)) {
		backWall(done, hole.left, 0, height);
		backWall(hole.left, hole.right, 0, hole.bottom);
		backWall(hole.left, hole.right, hole.top, height);
		done = hole.right;
	}
	backWall(done, right + THICK, 0, height);
	sideWall(right + THICK / 2, back, front, 0, height);
	if (opening) {
		const x = left - THICK / 2;
		sideWall(x, back, front, 0, opening.bottom);
		sideWall(x, back, front, opening.top, height);
		sideWall(x, back, opening.from, opening.bottom, opening.top);
		sideWall(x, opening.to, front, opening.bottom, opening.top);
	} else {
		sideWall(left - THICK / 2, back, front, 0, height);
	}

	wallsBeyond(room, paint, { bottom: 0, top: height });

	const plaster = materials.matte(ceiling);
	room.decor(new BoxGeometry(width, 0.3, depth), plaster, [centerX, height + 0.15, centerZ]);
	room.decor(
		new PlaneGeometry(width, BEYOND).rotateX(Math.PI / 2), plaster,
		[centerX, height, front + BEYOND / 2], { castShadow: false }
	);
	room.collider(ColliderDesc.cuboid(width / 2, 0.15, depth / 2), [centerX, height + 0.15, centerZ]);
	// The side of the camera is open to the eye, but nothing falls out of it
	room.collider(ColliderDesc.cuboid(width / 2, height, THICK / 2), [centerX, height / 2, front + THICK / 2]);
	return {};
});

const drawTiles = (colors: FloorColors) => (context: CanvasRenderingContext2D, width: number) => {
	const tile = width / 4;
	for (let row = 0; row < 4; row++) {
		for (let column = 0; column < 4; column++) {
			context.fillStyle = colors[(row + column) % 2];
			context.fillRect(column * tile, row * tile, tile, tile);
			context.fillStyle = `rgba(0,0,0,${randomBetween(0, 0.12)})`;
			context.fillRect(column * tile, row * tile, tile, tile);
			context.strokeStyle = "rgba(20,14,10,0.7)";
			context.lineWidth = 3;
			context.strokeRect(column * tile, row * tile, tile, tile);
		}
	}
};

const drawBoards = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const board = 64;
	context.fillStyle = "#5a3a28";
	context.fillRect(0, 0, width, height);
	for (let y = 0; y < height; y += board) {
		const isDark = (y / board) % 2 === 1;
		context.fillStyle = `rgba(${isDark ? "20,8,2" : "150,96,60"},${randomBetween(0.08, 0.22)})`;
		context.fillRect(0, y, width, board);
		for (let grain = 0; grain < 18; grain++) {
			const line = y + randomBetween(0, board);
			context.strokeStyle = `rgba(25,10,4,${randomBetween(0.08, 0.2)})`;
			context.beginPath();
			context.moveTo(0, line);
			context.bezierCurveTo(
				width / 3, line + randomBetween(-5, 5), (width * 2) / 3, line + randomBetween(-5, 5), width, line
			);
			context.stroke();
		}
		context.fillStyle = "#1c0d06";
		context.fillRect(0, y, width, 2);
		context.fillRect(randomBetween(0, width), y, 2, board);
	}
};
