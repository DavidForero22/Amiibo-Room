import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { PlaneGeometry, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import type { BackOpening } from "../../objects/roomShell";
import { followDaylight } from "../../objects/weather/daylight";
import { skyGlass } from "../../objects/weather/skyGlass";

interface BackWindowOptions {
	/** The same hole given to the room shell. */
	opening: BackOpening;
	frame: number;
	sill: number;
}

/** Window over the sink, with the city behind and room for two on the sill. */
export const backWindow = defineObject<BackWindowOptions>((room, _at, { opening, frame, sill }) => {
	const { materials } = room;
	const { back } = room.definition.bounds;
	const { left, right, bottom, top } = opening;
	const width = right - left;
	const height = top - bottom;
	const x = (left + right) / 2;
	const y = (bottom + top) / 2;
	const wood = materials.matte(frame);

	for (const edge of [left, x, right]) room.decor(materials.box(0.11, height, 0.12, 0.02), wood, [edge, y, back - 0.12]);
	for (const edge of [y + 0.35, top]) room.decor(materials.box(width, 0.11, 0.12, 0.02), wood, [x, edge, back - 0.12]);
	room.block([width + 0.4, 0.12, 0.95], materials.matte(sill, { roughness: 0.55 }), [x, bottom, back + 0.2], {
		surface: "wood",
	});
	room.slotRow([left + 0.55, bottom + 0.07, back + 0.24], [right - 0.55, bottom + 0.07, back + 0.24], 2);
	room.collider(ColliderDesc.cuboid(width / 2, height / 2, 0.05), [x, y, back - 0.2]);

	room.decor(new PlaneGeometry(9, 6.6), skyGlass(room, 9 / 6.6), [x + 0.4, 4, back - 2], {
		castShadow: false, receiveShadow: false, moves: true,
	});
	const glow = room.ambientLight(new PointLight(0x8fb4d8, 9, 7, 1.5));
	glow.position.set(x, y, back + 0.9);
	followDaylight(room, glow, 11);
	return {};
});
