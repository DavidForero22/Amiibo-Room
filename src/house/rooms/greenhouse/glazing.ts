import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import type { BackOpening, Opening } from "../../objects/roomShell";
import { skyGlass } from "../../objects/weather/skyGlass";
import { GARDEN } from "./gardenView";

const BAR = 0.09;

interface GlazingOptions {
	/** The same holes given to the room shell. */
	back: BackOpening;
	side: Opening;
	frame: number;
}

/** White bars, beams overhead and the garden. There is no glass: nobody would tell. */
export const glazing = defineObject<GlazingOptions>((room, _at, { back, side, frame }) => {
	const { materials } = room;
	const bounds = room.definition.bounds;
	const paint = materials.matte(frame);
	const bar = (size: [number, number, number], at: [number, number, number]) => room.decor(materials.box(...size, 0.01), paint, at);

	const wide = back.right - back.left;
	const tall = back.top - back.bottom;
	const middle = { x: (back.left + back.right) / 2, y: (back.bottom + back.top) / 2 };
	for (let i = 0; i <= 6; i++) bar([i % 6 ? BAR : 0.2, tall, 0.16], [back.left + (wide * i) / 6, middle.y, bounds.back - 0.05]);
	for (const up of [0, 0.36, 0.72, 1]) bar([wide, up % 1 ? BAR : 0.2, 0.16], [middle.x, back.bottom + tall * up, bounds.back - 0.05]);
	room.collider(ColliderDesc.cuboid(wide / 2, tall / 2, 0.1), [middle.x, middle.y, bounds.back - 0.1]);

	const long = side.to - side.from;
	const high = side.top - side.bottom;
	const center = { y: (side.bottom + side.top) / 2, z: (side.from + side.to) / 2 };
	for (let i = 0; i <= 5; i++) bar([0.16, high, i % 5 ? BAR : 0.2], [bounds.left - 0.05, center.y, side.from + (long * i) / 5]);
	for (const up of [0, 0.36, 0.72, 1]) bar([0.16, up % 1 ? BAR : 0.2, long], [bounds.left - 0.05, side.bottom + high * up, center.z]);
	room.collider(ColliderDesc.cuboid(0.1, high / 2, long / 2), [bounds.left - 0.1, center.y, center.z]);

	for (let x = bounds.left + 1.6; x < bounds.right; x += 2.2) bar([0.14, 0.24, 9.4], [x, bounds.height - 0.1, 0.8]);

	const garden = skyGlass(room, 1.6, GARDEN);
	const far = { castShadow: false, receiveShadow: false, moves: true };
	room.decor(new PlaneGeometry(17, 9.5), garden, [middle.x, 3.9, bounds.back - 2.4], far);
	room.decor(new PlaneGeometry(14, 9.5), garden, [bounds.left - 2.4, 3.9, center.z], { ...far, rotation: [0, Math.PI / 2, 0] });
	return {};
});
