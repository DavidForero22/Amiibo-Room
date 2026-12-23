import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Color, Group, MeshBasicMaterial, PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import type { Side } from "../../engine/passage";
import { buildBulbs, buildSign, passageParts } from "../../objects/passageParts";

const SIZE = { width: 2, depth: 1.7, back: 0.5, front: 0.2 };
const RIM = 0.12;

interface TrapdoorOptions {
	side: Side;
	wood: number;
	leaf: number;
	/** Colour of the bulbs and of the light that comes up. */
	light: number;
}

/** Cellar hatch on the floor, a little tilted towards you. It is a door like the others. */
export const trapdoor = defineObject<TrapdoorOptions>((room, at, { side, wood, leaf, light }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const { width, depth, back, front } = SIZE;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const slope = Math.atan2(back - front, depth);

	room.decor(materials.box(width + RIM * 2, front, RIM, 0.02), timber, [x, y + front / 2, z + depth / 2]);
	room.decor(materials.box(width + RIM * 2, back, RIM, 0.02), timber, [x, y + back / 2, z - depth / 2]);
	for (const edge of [-1, 1]) {
		room.decor(materials.box(RIM, 0.2, depth + 0.05, 0.02), timber, [x + (edge * (width + RIM)) / 2, y + (back + front) / 2 - 0.1, z], {
			rotation: [slope, 0, 0],
		});
		room.decor(materials.box(RIM * 0.8, front, depth, 0.02), timber, [x + (edge * (width + RIM)) / 2, y + front / 2, z]);
	}
	room.collider(ColliderDesc.cuboid(width / 2 + RIM, (back + front) / 4, depth / 2 + RIM / 2), [x, y + (back + front) / 4, z]);

	// The way down is painted: steps that get lighter towards the lamp below
	const { r, g, b } = new Color(light).convertLinearToSRGB();
	const steps = materials.paint(64, 64, (context, across, down) => {
		for (let i = 0; i < 6; i++) {
			const shade = 0.12 + i * 0.13;
			context.fillStyle = `rgb(${r * 255 * shade},${g * 255 * shade},${b * 255 * shade})`;
			context.fillRect(0, (i * down) / 6, across, down / 6 - 2);
		}
	});
	room.decor(new PlaneGeometry(width, depth).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: steps }), [x, y + 0.02, z], {
		castShadow: false, receiveShadow: false,
	});

	const bulbs = buildBulbs(room, [x, y + front - 0.08, z + depth / 2 + 0.08], light);
	const hinge = new Group();
	hinge.position.set(x, y + back, z - depth / 2);
	room.group.add(hinge);
	const lid = room.decor(materials.box(width, 0.09, depth, 0.02), materials.matte(leaf, { roughness: 0.5 }), [0, 0, depth / 2], { parent: hinge });
	room.decor(materials.box(0.34, 0.07, 0.07, 0.02), materials.matte(0xd9a441, { roughness: 0.5 }), [0, 0.1, depth - 0.2], { parent: hinge });
	const flat = new Group();
	flat.rotation.x = -Math.PI / 2;
	hinge.add(flat);
	buildSign(room, [0, -depth * 0.45, 0.06], room.text(room.passage(side).name), flat);
	const turn = (angle: number) => (hinge.rotation.x = slope - angle);
	turn(0);

	return passageParts(room, side, {
		turn,
		touch: [lid],
		bulbs,
		front: vec(x, y + 0.4, z),
		inwards: vec(0, 0.45, 0.9),
		dropPoint: vec(x, y + 0.7, z + 0.1),
		beyond: vec(x, y - 1.8, z),
	});
});
