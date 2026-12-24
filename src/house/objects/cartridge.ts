import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh } from "three";
import { defineObject } from "../engine/defineObject";
import { randomBetween } from "../engine/math";

interface CartridgeOptions {
	shell: number;
	sticker: number;
}

/** A game cartridge, made to be stacked and knocked over. */
export const cartridge = defineObject<CartridgeOptions>((room, at, { shell, sticker }) => {
	const { materials } = room;
	const mesh = new Group();
	const label = new Mesh(materials.box(0.44, 0.015, 0.36, 0.005), materials.plastic(sticker));
	label.position.set(0, 0.066, 0.03);
	mesh.add(new Mesh(materials.box(0.62, 0.13, 0.56, 0.03), materials.plastic(shell)), label);
	room.loose(
		mesh, [ColliderDesc.cuboid(0.31, 0.065, 0.28).setDensity(1.1).setFriction(0.8)],
		at, { kind: "cartridge", isFlat: true, radius: 0.36, height: 0.13 }, randomBetween(-0.3, 0.3)
	);
	return {};
});
