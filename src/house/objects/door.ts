import { ColliderDesc } from "@dimforge/rapier3d-compat";
import {
	BoxGeometry,
	Color,
	Group,
	MeshBasicMaterial,
	PlaneGeometry,
	SphereGeometry,
} from "three";
import { defineObject } from "../engine/defineObject";
import { vec } from "../engine/math";
import type { Passage } from "../engine/passage";
import type { LiveRoom } from "../engine/LiveRoom";
import { buildBulbs, buildSign, passageParts } from "./passageParts";
import { hangOnDoor } from "./festive/doorOrnament";
import type { BackOpening } from "./roomShell";

const WIDTH = 1.7;
const HEIGHT = 3.9;
const FRAME = 0.16;
const STEPS = 7;
/** Which way the stairs go. The other sides are on the same floor. */
const DIRECTIONS: Partial<Record<Passage["side"], 1 | -1>> = { up: 1, down: -1 };

interface DoorOptions {
	side: Passage["side"];
	wood: number;
	leaf: number;
	/** Colour of the bulbs and of what is seen behind. */
	light: number;
	/** It gets the ornament on festivities. One door for each room. */
	isFestive?: true;
}

/** The hole a door needs in the back wall, for the room shell. */
export const doorOpening = (x: number): BackOpening => ({
	left: x - WIDTH / 2, right: x + WIDTH / 2, bottom: 0, top: HEIGHT,
});

/**
 * Door in the back wall, with stairs behind it, or a passage if the next room
 * is on the same floor. Tap it to go through or let a figure go over it to send it. Closed, its bulbs show how close it is to
 * opening. `at` is the middle of its threshold, on the wall.
 */
export const door = defineObject<DoorOptions>((room, at, { side, wood, leaf, light, isFestive }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const timber = materials.matte(wood, { roughness: 0.55 });

	for (const edge of [-1, 1]) {
		room.decor(materials.box(FRAME, HEIGHT + FRAME, 0.16, 0.02), timber, [
			x + edge * (WIDTH / 2 + FRAME / 2), y + (HEIGHT + FRAME) / 2, z + 0.05,
		]);
	}
	room.decor(materials.box(WIDTH + FRAME * 2 + 0.1, 0.3, 0.2, 0.02), timber, [x, y + HEIGHT + 0.15, z + 0.06]);
	buildWayThrough(room, at, DIRECTIONS[side] ?? 0, light);
	const bulbs = buildBulbs(room, [x, y + HEIGHT + 0.15, z + 0.18], light);
	buildSign(room, [x, y + HEIGHT + 0.56, z + 0.03], room.text(room.passage(side).name));

	// It turns on its left edge, away from the room
	const hinge = new Group();
	hinge.position.set(x - WIDTH / 2, y, z - 0.08);
	room.group.add(hinge);
	const paint = materials.matte(leaf, { roughness: 0.5 });
	const slab = room.decor(materials.box(WIDTH - 0.03, HEIGHT - 0.03, 0.1, 0.02), paint, [WIDTH / 2, HEIGHT / 2, 0], {
		parent: hinge,
	});
	for (const [height, middle] of [[1.5, 0.98], [1.6, 2.78]]) {
		room.decor(materials.box(1.2, height, 0.05, 0.02), paint, [WIDTH / 2, middle, 0.05], { parent: hinge });
	}
	room.decor(new SphereGeometry(0.09, 20, 14), materials.matte(0xd9a441, { roughness: 0.5 }), [WIDTH - 0.2, 1.85, 0.14], {
		parent: hinge,
	});
	if (isFestive) hangOnDoor(room, hinge, [WIDTH / 2, 2.85, 0.08]);
	room.collider(ColliderDesc.cuboid(WIDTH / 2, HEIGHT / 2, 0.06), [x, y + HEIGHT / 2, z - 0.06]);

	return passageParts(room, side, {
		turn: (angle) => (hinge.rotation.y = angle),
		touch: [slab],
		bulbs,
		front: vec(x, y + HEIGHT / 2, z),
		inwards: vec(0, 0, 1),
		dropPoint: vec(x, y + 0.5, z + 0.9),
		beyond: vec(x, y + 0.05, z - 0.9),
	});
});

/** A narrow stairwell, or a corridor if it goes neither up nor down. It has no lamp of its own: the light at the end is painted. */
export const buildWayThrough = (room: LiveRoom, { x, y, z }: { x: number; y: number; z: number }, direction: 1 | 0 | -1, light: number) => {
	const { materials } = room;
	const plaster = materials.matte(0x4a3630);
	const wood = materials.matte(0x6b4630);
	const back = z - 0.4;
	const depth = 3;
	const reach = { castShadow: false };
	for (const edge of [-1, 1]) {
		room.decor(new BoxGeometry(0.1, 9, depth), plaster, [x + edge * (WIDTH / 2 + 0.35), y + 1.5, back - depth / 2], reach);
	}
	room.decor(new BoxGeometry(WIDTH + 0.8, 0.1, 0.7), wood, [x, y - 0.05, back + 0.05], reach);
	if (!direction) room.decor(new BoxGeometry(WIDTH + 0.6, 0.1, depth), wood, [x, y - 0.05, back - depth / 2], reach);
	else for (let i = 1; i <= STEPS; i++) {
		room.decor(new BoxGeometry(WIDTH + 0.6, 0.36, 0.42), wood, [x, y + direction * i * 0.34 - 0.18, back - 0.1 - i * 0.38], reach);
	}
	const { r, g, b } = new Color(light).convertLinearToSRGB();
	const shade = (alpha: number) => `rgba(${r * 255},${g * 255},${b * 255},${alpha})`;
	const glow = materials.paint(64, 128, (context, width, height) => {
		context.fillStyle = "#140d0d";
		context.fillRect(0, 0, width, height);
		const middle = height * (direction > 0 ? 0.2 : direction < 0 ? 0.75 : 0.5);
		const gradient = context.createRadialGradient(width / 2, middle, 2, width / 2, middle, height * 0.7);
		gradient.addColorStop(0, shade(0.95));
		gradient.addColorStop(1, shade(0));
		context.fillStyle = gradient;
		context.fillRect(0, 0, width, height);
	});
	room.decor(new PlaneGeometry(WIDTH + 0.8, 9), new MeshBasicMaterial({ map: glow }), [x, y + 1.5, back - depth], {
		castShadow: false, receiveShadow: false,
	});
};
