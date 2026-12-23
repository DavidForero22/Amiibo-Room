import { PlaneGeometry, MeshStandardMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, type Triple } from "../../engine/math";

const DEPTH = 1.5;
const THICK = 0.14;
const BASIN_FLOOR = 1.2;
const DOOR_WIDTH = 0.92;

interface CounterOptions {
	from: number;
	to: number;
	height: number;
	sink: { from: number; to: number };
	cabinet: number;
	worktop: number;
	knob: number;
}

/** Cabinets along the wall with a worktop and a sink you can fall into. */
export const counter = defineObject<CounterOptions>((room, at, { from, to, height, sink, cabinet, worktop, knob }) => {
	const { materials } = room;
	const { z } = at;
	const { back } = room.definition.bounds;
	const paint = materials.matte(cabinet, { roughness: 0.55 });
	const stone = materials.matte(worktop, { roughness: 0.35 });
	const steel = materials.plastic(0x9aa3a2, { metalness: 0.75, roughness: 0.2 });
	const front = z + DEPTH / 2 - 0.12;

	/** A box between two heights, from one x to another. */
	const span = (left: number, right: number, bottom: number, top: number, depth: number, middle: number) => ({
		size: [right - left, top - bottom, depth] as Triple,
		at: [(left + right) / 2, (bottom + top) / 2, middle] as Triple,
	});
	const under = height - THICK;
	for (const [left, right] of [[from, sink.from], [sink.to, to]]) {
		const body = span(left, right, 0.12, under, DEPTH - 0.2, z - 0.02);
		room.block(body.size, paint, body.at, { corner: 0.02 });
		const top = span(left, right, under, height, DEPTH, z);
		room.block(top.size, stone, top.at, { surface: "wood", corner: 0.04 });
	}

	// The sink: a lower body, its basin and the strips of worktop around it
	const low = span(sink.from, sink.to, 0.12, BASIN_FLOOR, DEPTH - 0.2, z - 0.02);
	room.block(low.size, paint, low.at, { corner: 0.02 });
	const floor = span(sink.from, sink.to, BASIN_FLOOR, BASIN_FLOOR + 0.05, DEPTH - 0.4, z);
	room.block(floor.size, steel, floor.at, { surface: "metal", corner: 0.01 });
	for (const side of [-1, 1]) {
		const wall = span(sink.from, sink.to, BASIN_FLOOR, under, 0.12, z + side * 0.56);
		room.block(wall.size, side > 0 ? paint : steel, wall.at, { corner: 0.01 });
		const strip = span(sink.from, sink.to, under, height, 0.26, z + side * 0.62);
		room.block(strip.size, stone, strip.at, { corner: 0.04 });
	}
	for (const side of [sink.from + 0.02, sink.to - 0.02]) {
		room.decor(materials.box(0.05, under - BASIN_FLOOR, 1.1, 0.01), steel, [side, (under + BASIN_FLOOR) / 2, z]);
	}

	// Cabinet doors, as many as fit, and the plinth
	const doors = Math.floor((to - from) / DOOR_WIDTH);
	const step = (to - from) / doors;
	for (let i = 0; i < doors; i++) {
		const x = from + step * (i + 0.5);
		room.decor(materials.box(step - 0.08, under - 0.36, 0.06, 0.02), paint, [x, under / 2 + 0.04, front + 0.02]);
		const edge = i % 2 ? -1 : 1;
		room.decor(materials.cylinder(0.05, 0.05, 0.08, 16), materials.plastic(knob), [
			x + edge * (step / 2 - 0.16), under - 0.4, front + 0.08,
		], { rotation: [Math.PI / 2, 0, 0] });
	}
	room.decor(materials.box(to - from, 0.14, DEPTH - 0.35, 0.01), materials.matte(0x1c1614), [(from + to) / 2, 0.07, z - 0.05]);

	const tiles = new MeshStandardMaterial({
		map: materials.paint(256, 256, drawTiles, [(to - from) / 1.2, 1]), roughness: 0.25, envMapIntensity: 0.8,
	});
	room.decor(new PlaneGeometry(to - from, 1.14), tiles, [(from + to) / 2, height + 0.57, back + 0.012], { castShadow: false });

	const slot = height + 0.01;
	room.slotRow([from + 1.95, slot, z + 0.1], [sink.from - 0.5, slot, z + 0.1], 3);
	return {};
});

const drawTiles = (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.fillStyle = "#6f6a58";
	context.fillRect(0, 0, width, height);
	const tile = width / 4;
	for (let row = 0; row < 4; row++) {
		for (let column = 0; column < 4; column++) {
			const light = randomBetween(70, 78);
			context.fillStyle = (row + column * 3) % 7 === 0 ? "#5f9184" : `hsl(42 34% ${light}%)`;
			context.fillRect(column * tile + 2, row * tile + 2, tile - 4, tile - 4);
		}
	}
};
