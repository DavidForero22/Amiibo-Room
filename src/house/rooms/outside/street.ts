import {
	BackSide,
	BoxGeometry,
	CylinderGeometry,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	RepeatWrapping,
	type Texture,
} from "three";
import { defineObject } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import { randomBetween } from "../../engine/math";
import { drawCity } from "../../objects/rainGlass";

/** The street goes on further than one can see. */
const LENGTH = 130;
const MIDDLE = 12;
const LAWN_END = 4.5;
const KERB = 6.4;
const ROAD_TOP = -0.18;

/** Lawn, pavement and wet road, with the neighbours and the city behind. */
export const street = defineObject((room) => {
	const { materials } = room;
	const { left, right, back, front } = room.definition.bounds;
	const strip = (from: number, to: number, top: number, map: Texture, roughness: number) =>
		room.solid(
			new BoxGeometry(LENGTH, 0.4, to - from), new MeshStandardMaterial({ map, roughness }),
			[MIDDLE, top - 0.2, (from + to) / 2], { castShadow: false }
		);

	strip(back - 26, LAWN_END, -0.01, materials.paint(256, 256, drawLawn, [LENGTH / 5, 6]), 0.95);
	strip(LAWN_END, KERB, 0, materials.paint(256, 256, drawPaving, [LENGTH / 2, 1]), 0.5);
	strip(KERB, KERB + 18, ROAD_TOP, materials.paint(512, 512, drawRoad, [LENGTH / 9, 1]), 0.32);
	room.surfaces.push({ y: 0, left, right, back: back + 2.8, front, material: "floor" });

	// Stones up to the porch
	const stone = materials.matte(0x8a7f74, { roughness: 0.6 });
	for (let i = 0; i < 5; i++) {
		room.decor(materials.box(1.9 - (i % 2) * 0.25, 0.08, 0.85, 0.04), stone, [(i % 2) * 0.12, 0.01, -0.3 + i * 1.02]);
	}

	buildNeighbours(room);
	buildSky(room);
	return {};
});

const buildNeighbours = (room: LiveRoom) => {
	const { materials } = room;
	const light = materials.glow(0xffc070, 0.9);
	const roof = materials.matte(0x231d28);
	for (const [x, width, height, color] of [
		[-19, 12, 7, 0x3d4656], [20, 13, 7.5, 0x50443c], [37, 12, 9, 0x40404f], [54, 13, 7, 0x4a3c42],
	]) {
		const wall = materials.matte(color);
		room.decor(new BoxGeometry(width, height, 8), wall, [x, height / 2, -9], { castShadow: false });
		room.decor(new CylinderGeometry(0.1, 0.72 * width, 3.2, 4).rotateY(Math.PI / 4).scale(1, 1, 0.62), roof, [x, height + 1.6, -9], {
			castShadow: false,
		});
		for (const [across, up] of [[-0.28, 0.32], [0.24, 0.7]]) {
			const at = [x + across * width, up * height] as const;
			room.decor(new PlaneGeometry(1.5, 1.5), light, [...at, -4.97], { castShadow: false });
			room.decor(new BoxGeometry(0.08, 1.5, 0.04), roof, [...at, -4.95], { castShadow: false });
			room.decor(new BoxGeometry(1.5, 0.08, 0.04), roof, [...at, -4.95], { castShadow: false });
		}
	}
	// Lamps further along, seen when the van comes
	const glow = materials.glow(0xffb070, 3);
	const pole = materials.matte(0x2d2a30);
	for (const x of [24, 42, 60]) {
		room.decor(new BoxGeometry(0.16, 7, 0.16), pole, [x, 3.5, 5.3], { castShadow: false });
		room.decor(new BoxGeometry(0.9, 0.14, 0.4), glow, [x, 7, 5.6], { castShadow: false });
	}
};

const buildSky = (room: LiveRoom) => {
	const map = room.materials.paint(512, 384, drawCity);
	map.wrapS = RepeatWrapping;
	map.repeat.x = 5;
	room.decor(
		new CylinderGeometry(66, 66, 40, 48, 1, true),
		new MeshBasicMaterial({ map, side: BackSide, fog: false }), [MIDDLE, 14, 0],
		{ castShadow: false, receiveShadow: false }
	);
};

const speckle = (context: CanvasRenderingContext2D, size: number, count: number, color: string) => {
	for (let i = 0; i < count; i++) {
		context.fillStyle = `rgba(${color},${randomBetween(0.04, 0.2)})`;
		context.fillRect(randomBetween(0, size), randomBetween(0, size), randomBetween(1, 3), randomBetween(2, 7));
	}
};

const drawLawn = (context: CanvasRenderingContext2D, size: number) => {
	context.fillStyle = "#3a5636";
	context.fillRect(0, 0, size, size);
	speckle(context, size, 900, "20,34,16");
	speckle(context, size, 500, "150,180,110");
};

const drawPaving = (context: CanvasRenderingContext2D, size: number) => {
	context.fillStyle = "#7c7470";
	context.fillRect(0, 0, size, size);
	speckle(context, size, 500, "40,34,34");
	context.strokeStyle = "#4a4444";
	context.lineWidth = 5;
	context.strokeRect(0, 0, size, size);
	context.strokeRect(size / 2, 0, size, size);
	// The kerb, on the side of the road
	context.fillStyle = "#a39a90";
	context.fillRect(0, size - 26, size, 26);
};

const drawRoad = (context: CanvasRenderingContext2D, size: number) => {
	context.fillStyle = "#34333b";
	context.fillRect(0, 0, size, size);
	speckle(context, size, 2600, "10,10,14");
	speckle(context, size, 900, "150,150,170");
	context.fillStyle = "#cfc4a8";
	context.fillRect(0, size * 0.28, size * 0.42, 9);
};
