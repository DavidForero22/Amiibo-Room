import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group } from "three";
import { defineObject } from "../../engine/defineObject";
import { easeOutBack, lerp, vec } from "../../engine/math";
import type { Side } from "../../engine/passage";
import { buildBooks } from "../../objects/books";
import { buildWayThrough } from "../../objects/door";
import { passageParts } from "../../objects/passageParts";
import type { BackOpening } from "../../objects/roomShell";

const SIZE = { width: 2.3, height: 4.7, depth: 0.6 };
const BOARDS = [0.12, 1.6, 3.08];

interface SecretBookcaseOptions {
	side: Side;
	wood: number;
	books: readonly number[];
	/** The one that opens it. */
	book: number;
	light: number;
}

/** The hole it hides in the back wall, for the room shell. */
export const secretOpening = (x: number): BackOpening => ({
	left: x - SIZE.width / 2, right: x + SIZE.width / 2, bottom: 0, top: SIZE.height,
});

/** Looks like any other bookcase, but for one red book. It is a door, and never says where to. */
export const secretBookcase = defineObject<SecretBookcaseOptions>((room, at, { side, wood, books, book, light }) => {
	const { materials, sound, tweens } = room;
	const { width, height, depth } = SIZE;
	const { x, y, z } = at;
	buildWayThrough(room, at, 0, light);

	// It turns on its left edge, away from the room
	const hinge = new Group();
	hinge.position.set(x - width / 2, y, z);
	room.group.add(hinge);
	const part = { parent: hinge };
	const timber = materials.matte(wood, { roughness: 0.55 });
	const front = depth / 2 - 0.2;
	const back = room.decor(materials.box(width, height, 0.08, 0.02), timber, [width / 2, height / 2, front - depth / 2 + 0.04], part);
	for (const edge of [0.06, width - 0.06]) room.decor(materials.box(0.12, height, depth, 0.02), timber, [edge, height / 2, front], part);
	for (const board of [...BOARDS, height - 0.06]) room.decor(materials.box(width, 0.12, depth, 0.02), timber, [width / 2, board, front], part);
	const shelves = BOARDS.map((board) => ({ from: 0.14, to: width - 0.14, y: board + 0.06, z: front - 0.02 }));
	// The red book has its own place in the middle row
	const [low, middle, high] = shelves;
	buildBooks(room, books, [low, { ...middle, to: 1.05 }, { ...middle, from: 1.32 }, high], hinge);

	const pivot = new Group();
	pivot.position.set(1.18, middle.y, front - 0.2);
	hinge.add(pivot);
	const red = room.decor(materials.box(0.22, 1.12, 0.52, 0.02), materials.matte(book), [0, 0.56, 0.24], { parent: pivot });
	for (const up of [0.2, 0.92]) room.decor(materials.box(0.225, 0.05, 0.525, 0.01), materials.matte(0xe0b04a), [0, up, 0.24], { parent: pivot });
	room.collider(ColliderDesc.cuboid(width / 2, height / 2, depth / 2), [x, y + height / 2, z + front]);

	const parts = passageParts(room, side, {
		turn: (angle) => (hinge.rotation.y = angle),
		touch: [red, back],
		front: vec(x, y + 1.95, z),
		inwards: vec(0, 0, 1),
		dropPoint: vec(x, y + 0.5, z + 1.2),
		beyond: vec(x, y + 0.05, z - 0.9),
		locked: "house.library.hollow",
	});
	const pull = async () => {
		sound.tick();
		await tweens.run(0.3, (t) => (pivot.rotation.x = lerp(0, 0.4, t)), easeOutBack);
		await tweens.run(0.3, (t) => (pivot.rotation.x = lerp(0.4, 0, t)));
	};
	return {
		...parts,
		onTap: () => {
			void pull();
			if (room.passage(side).isOpen) room.achieve("secretPassage");
			parts.onTap?.();
		},
	};
});
