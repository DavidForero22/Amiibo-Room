import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { ExtrudeGeometry, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, type Texture, type Vector3 } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";

export const CABINET = { width: 1.6, height: 3.7, depth: 1.5 };
/** Middle of the glass, from the middle of the base, and how far back it leans. */
export const SCREEN = { y: 2.55, z: 0.1, lean: -0.19, width: 1.3, height: 1.066 };
const SIDE = 0.09;
/** Outline of the sides: how far from the back and how high. */
const PROFILE = [[0, 0], [1.2, 0], [1.2, 1.5], [1.5, 1.72], [1.5, 1.86], [0.98, 1.95], [0.74, 3.14], [1.2, 3.26], [1.2, 3.7], [0, 3.7]] as const;

export interface CabinetColors {
	sides: number;
	trim: number;
	button: number;
	marquee: string;
	ink: string;
}

/** The furniture of an arcade machine, with room for a figure on top. `picture` is what its screen shows. */
export const buildCabinet = (room: LiveRoom, at: Vector3, name: string, { sides, trim, button, marquee, ink }: CabinetColors, picture: Texture) => {
	const { materials } = room;
	const { x, y, z } = at;
	const { width, height, depth } = CABINET;
	const back = z - depth / 2;
	const inside = width - SIDE * 2;
	const paint = materials.plastic(sides);
	const black = materials.plastic(0x17151b);
	const outline = new Shape();
	PROFILE.forEach(([deep, up], i) => (i ? outline.lineTo(deep, up) : outline.moveTo(deep, up)));

	const shell = [-1, 1].map((side) =>
		room.decor(
			new ExtrudeGeometry(outline, { depth: SIDE, bevelEnabled: false }).rotateY(-Math.PI / 2), paint,
			[x + side * (width / 2 - SIDE / 2) + SIDE / 2, y, back]
		)
	);
	const box = (tall: number, deep: number, up: number, out: number, material = black) =>
		room.decor(materials.box(inside, tall, deep, 0.01), material, [x, y + up, back + out]);
	const body = [
		box(1.5, 1.1, 0.75, 0.6, paint),
		box(height - 1.5, 0.6, 1.5 + (height - 1.5) / 2, 0.35),
		box(0.08, 1.15, height - 0.04, 0.6, paint),
	];
	const panel = room.decor(materials.box(inside, 0.1, 0.62, 0.02), black, [x, y + 1.84, back + 1.2], { rotation: [0.17, 0, 0] });
	const steel = materials.plastic(0xb9b4aa);
	room.decor(materials.cylinder(0.025, 0.025, 0.26, 8), steel, [x - 0.36, y + 2, back + 1.24]);
	room.decor(new SphereGeometry(0.085, 16, 12), materials.plastic(button), [x - 0.36, y + 2.14, back + 1.24]);
	for (const across of [0.12, 0.38]) {
		room.decor(materials.cylinder(0.09, 0.09, 0.07, 18), materials.plastic(button), [x + across, y + 1.91, back + 1.24], { rotation: [0.17, 0, 0] });
	}
	room.decor(materials.box(0.62, 0.62, 0.04, 0.01), black, [x, y + 0.72, back + 1.16]);
	for (const across of [-0.13, 0.13]) {
		room.decor(materials.box(0.09, 0.16, 0.03, 0.01), materials.plastic(trim), [x + across, y + 0.8, back + 1.19]);
	}

	const sign = materials.paint(256, 72, (context) => {
		context.fillStyle = marquee;
		context.fillRect(0, 0, 256, 72);
		context.fillStyle = ink;
		context.fillRect(0, 60, 256, 5);
		context.font = 'bold 34px "Atkinson Hyperlegible", sans-serif';
		context.textAlign = "center";
		context.fillText(name.toUpperCase(), 128, 44, 236);
	});
	const lit = (map: Texture, intensity: number) =>
		new MeshStandardMaterial({ color: 0x050505, roughness: 0.6, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: intensity });
	const flat = { castShadow: false, receiveShadow: false };
	room.decor(new PlaneGeometry(inside, 0.42), lit(sign, 0.9), [x, y + 3.48, back + 1.17], flat);
	const screen = room.decor(new PlaneGeometry(SCREEN.width, SCREEN.height), lit(picture, 1.15), [x, y + SCREEN.y, z + SCREEN.z], {
		...flat, moves: true, rotation: [SCREEN.lean, 0, 0],
	});

	room.collider(ColliderDesc.cuboid(width / 2, height / 2, 0.6), [x, y + height / 2, back + 0.6]);
	room.surfaces.push({ y: y + height, left: x - width / 2, right: x + width / 2, back, front: back + 1.2, material: "plastic" });
	room.slotRow([x, y + height + 0.01, back + 0.6], [x, y + height + 0.01, back + 0.6], 1);
	return { screen, touch: [screen, panel, ...shell, ...body] };
};
