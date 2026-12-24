import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, type Vector3 } from "three";
import { defineObject, type ObjectParts } from "../../engine/defineObject";
import { easeOutBack, lerp, linear, vec } from "../../engine/math";
import type { Side } from "../../engine/passage";
import { buildBooks } from "../../objects/books";
import { buildWayThrough } from "../../objects/door";
import { passageParts } from "../../objects/passageParts";
import type { BackOpening } from "../../objects/roomShell";

const SIZE = { width: 2.3, height: 4.7, depth: 0.6 };
const BOARDS = [0.12, 1.6, 3.08];
/** The red book has its own place in the top row. */
const GAP = { from: 1.14, to: 1.3 };
const BOOK = { width: 0.13, height: 0.86, depth: 0.46 };

interface SecretBookcaseOptions {
	side: Side;
	wood: number;
	books: readonly number[];
	light: number;
}

interface SecretBookcase {
	/** What it does as a door. */
	passage: ObjectParts;
	/** What moves with it, and the gap for the red book from there: the middle of its foot, at the back. */
	hinge: Group;
	gap: Vector3;
}

/** The hole it hides in the back wall, for the room shell. */
export const secretOpening = (x: number): BackOpening => ({
	left: x - SIZE.width / 2, right: x + SIZE.width / 2, bottom: 0, top: SIZE.height,
});

/** Looks like any other bookcase, and tapping it only shakes it. It is a door, but only its red book opens it. */
export const secretBookcase = defineObject<SecretBookcaseOptions, SecretBookcase>((room, at, { side, wood, books, light }) => {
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
	const frame = [
		room.decor(materials.box(width, height, 0.08, 0.02), timber, [width / 2, height / 2, front - depth / 2 + 0.04], part),
		...[0.06, width - 0.06].map((edge) => room.decor(materials.box(0.12, height, depth, 0.02), timber, [edge, height / 2, front], part)),
		...[...BOARDS, height - 0.06].map((board) => room.decor(materials.box(width, 0.12, depth, 0.02), timber, [width / 2, board, front], part)),
	];
	const [low, middle, high] = BOARDS.map((board) => ({ from: 0.14, to: width - 0.14, y: board + 0.06, z: front - 0.02 }));
	buildBooks(room, books, [low, middle, { ...high, to: GAP.from }, { ...high, from: GAP.to }], hinge);
	room.collider(ColliderDesc.cuboid(width / 2, height / 2, depth / 2), [x, y + height / 2, z + front]);

	const passage = passageParts(room, side, {
		turn: (angle) => (hinge.rotation.y = angle),
		touch: [],
		front: vec(x, y + 1.95, z),
		inwards: vec(0, 0, 1),
		dropPoint: vec(x, y + 0.5, z + 1.2),
		beyond: vec(x, y + 0.05, z - 0.9),
		secret: "house.library.hollow",
	});
	return {
		label: "house.library.objects.bookcase",
		touch: frame,
		onTap: () => {
			sound.knock("wood", 3, "wood");
			void tweens.run(0.45, (t) => (hinge.position.x = x - width / 2 + Math.sin(t * Math.PI * 7) * 0.025 * (1 - t)), linear);
		},
		api: { passage, hinge, gap: vec((GAP.from + GAP.to) / 2, high.y, front - 0.2) },
	};
});

/** One more book among the rest, a bit redder. Tap it, and only it, to open the bookcase. */
export const redBook = defineObject<{ side: Side; color: number }>((room, _at, { side, color }) => {
	const { materials, sound, tweens } = room;
	const { passage, hinge, gap } = room.get(secretBookcase);
	const { width, height, depth } = BOOK;
	const pivot = new Group();
	pivot.position.copy(gap);
	hinge.add(pivot);
	const part = { parent: pivot };
	const cover = room.decor(materials.box(width, height, depth, 0.015), materials.matte(color), [0, height / 2, depth / 2 - 0.02], part);
	// Fingers are wider than the book
	const reach = room.decor(materials.box(width + 0.12, height + 0.1, depth, 0.01), materials.matte(color), [0, height / 2, depth / 2], { ...part, moves: true });
	reach.visible = false;

	const pull = async () => {
		sound.tick();
		await tweens.run(0.3, (t) => (pivot.rotation.x = lerp(0, 0.4, t)), easeOutBack);
		await tweens.run(0.3, (t) => (pivot.rotation.x = lerp(0.4, 0, t)));
	};
	const { isOpen, isNew } = room.passage(side);
	return {
		...passage,
		touch: [cover, reach],
		outline: [cover],
		// Carrying a figure past must not give it away
		onFigureDropped: isOpen && !isNew ? passage.onFigureDropped : undefined,
		onTap: () => {
			void pull();
			if (room.passage(side).isOpen) room.achieve("secretPassage");
			passage.onTap?.();
		},
	};
});
