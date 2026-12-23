import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh } from "three";
import { defineObject } from "../engine/defineObject";

/** A can that rolls further than you expect. */
export const sodaCan = defineObject<{ color: number }>((room, at, { color }) => {
	const { materials } = room;
	const mesh = new Group();
	const lid = new Mesh(materials.cylinder(0.14, 0.16, 0.05, 28), materials.plastic(0xd0d0d0, { metalness: 0.8 }));
	lid.position.y = 0.27;
	mesh.add(new Mesh(materials.cylinder(0.16, 0.16, 0.5, 28), materials.plastic(color)), lid);
	room.loose(
		mesh, [ColliderDesc.cylinder(0.27, 0.16).setDensity(0.9).setRestitution(0.4)],
		at, { radius: 0.18, height: 0.55, material: "metal" }
	);
	return {};
});
