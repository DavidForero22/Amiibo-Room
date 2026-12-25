import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Color, Group, MeshBasicMaterial, PlaneGeometry, SphereGeometry, type Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp, vec } from "../../engine/math";
import type { Side } from "../../engine/passage";
import { hangOnDoor } from "../../objects/festive/doorOrnament";
import type { BackOpening } from "../../objects/roomShell";
import { PORCH_FLOOR } from "./porch";

const WIDTH = 1.9;
const HEIGHT = 3.7;
const FRAME = 0.18;
const OPEN_ANGLE = 1.5;

interface FrontDoorOptions {
	side: Side;
	leaf: number;
	frame: number;
	light: number;
}

export interface FrontDoor {
	swing: (open: boolean) => Promise<void>;
	/** Just inside, where one is out of sight. */
	inside: Vector3;
}

/** The hole it needs in the front of the house. */
export const doorHole = (x: number): BackOpening => ({
	left: x - WIDTH / 2, right: x + WIDTH / 2, bottom: 0, top: PORCH_FLOOR + HEIGHT,
});

/** The door of the house, with a warm hall behind. Tap it to go in. */
export const frontDoor = defineObject<FrontDoorOptions, FrontDoor>((room, at, { side, leaf, frame, light }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const trim = materials.matte(frame, { roughness: 0.55 });
	for (const edge of [-1, 1]) {
		room.decor(materials.box(FRAME, HEIGHT + FRAME, 0.2, 0.03), trim, [
			x + edge * (WIDTH / 2 + FRAME / 2), y + HEIGHT / 2 + FRAME / 2, z + 0.06,
		]);
	}
	room.decor(materials.box(WIDTH + FRAME * 2, FRAME, 0.2, 0.03), trim, [x, y + HEIGHT + FRAME / 2, z + 0.06]);

	const hall = materials.paint(64, 128, drawHall(new Color(light)));
	room.decor(new PlaneGeometry(WIDTH + 1.6, HEIGHT + 1), new MeshBasicMaterial({ map: hall }), [x, y + HEIGHT / 2, z - 1.7], {
		castShadow: false, receiveShadow: false,
	});

	const hinge = new Group();
	hinge.position.set(x - WIDTH / 2, y, z - 0.08);
	room.group.add(hinge);
	const part = { parent: hinge };
	const paint = materials.matte(leaf, { roughness: 0.45 });
	const slab = room.decor(materials.box(WIDTH - 0.03, HEIGHT - 0.03, 0.12, 0.02), paint, [WIDTH / 2, HEIGHT / 2, 0], part);
	for (const across of [0.55, WIDTH - 0.55]) {
		room.decor(materials.box(0.66, 1.4, 0.05, 0.02), paint, [across, 0.95, 0.07], part);
	}
	room.decor(materials.box(1.36, 1.36, 0.06, 0.02), trim, [WIDTH / 2, 2.7, 0.06], part);
	room.decor(materials.box(1.16, 1.16, 0.06, 0.02), materials.plastic(0x1b2233, { roughness: 0.2 }), [WIDTH / 2, 2.7, 0.075], {
		...part, castShadow: false,
	});
	room.decor(materials.box(0.07, 1.16, 0.06, 0.01), trim, [WIDTH / 2, 2.7, 0.1], part);
	room.decor(materials.box(1.16, 0.07, 0.06, 0.01), trim, [WIDTH / 2, 2.7, 0.1], part);
	const brass = materials.plastic(0xd9a441, { metalness: 0.6 });
	room.decor(new SphereGeometry(0.09, 20, 14), brass, [WIDTH - 0.18, 1.8, 0.16], part);
	hangOnDoor(room, hinge, [WIDTH / 2, 2.72, 0.13]);
	room.collider(ColliderDesc.cuboid(WIDTH / 2, HEIGHT / 2, 0.06), [x, y + HEIGHT / 2, z - 0.06]);

	const swing = async (open: boolean) => {
		const from = hinge.rotation.y;
		if (open) sound.creak();
		await tweens.run(0.55, (t) => (hinge.rotation.y = lerp(from, open ? OPEN_ANGLE : 0, t)));
		if (!open) sound.clunk();
	};
	room.doorways.set(side, { front: vec(x, y + HEIGHT / 2, z), inwards: vec(0, 0, 1), swing });

	return {
		label: room.passage(side).label,
		touch: [slab],
		onTap: () => room.leaveBy(side),
		api: { swing, inside: vec(x, y + 0.05, z - 0.9) },
	};
});

const drawHall = (light: Color) => (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.fillStyle = "#2a1614";
	context.fillRect(0, 0, width, height);
	const glow = context.createRadialGradient(width / 2, height * 0.35, 2, width / 2, height * 0.35, height * 0.7);
	glow.addColorStop(0, `#${light.getHexString()}`);
	glow.addColorStop(1, "rgba(60,24,16,0)");
	context.fillStyle = glow;
	context.fillRect(0, 0, width, height);
};
