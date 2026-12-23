import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, LatheGeometry, Mesh, TorusGeometry, Vector2 } from "three";
import { defineObject } from "../../engine/defineObject";

const OUTLINE = [[0, 0.02], [0.17, 0.02], [0.19, 0.06], [0.19, 0.42], [0.165, 0.42], [0.16, 0.07], [0, 0.06]] as const;

/** The mug somebody left out. */
export const mug = defineObject<{ color: number }>((room, at, { color }) => {
	const { materials } = room;
	const glaze = materials.plastic(color, { roughness: 0.2 });
	const cup = new Mesh(materials.keep(new LatheGeometry(OUTLINE.map(([r, h]) => new Vector2(r, h - 0.22)), 32)), glaze);
	const handle = new Mesh(materials.keep(new TorusGeometry(0.11, 0.028, 10, 20)), glaze);
	handle.position.x = 0.22;
	const mesh = new Group();
	mesh.add(cup, handle);
	room.loose(
		mesh, [ColliderDesc.cylinder(0.21, 0.19).setDensity(1).setRestitution(0.2)],
		at, { kind: "mug", radius: 0.26, foot: 0.19, height: 0.44, material: "plastic" }, 0.7
	);
	return {};
});
