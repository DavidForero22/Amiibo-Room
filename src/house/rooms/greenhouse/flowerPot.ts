import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";

/** Little cactus in a pot, to throw around. It does not break. */
export const flowerPot = defineObject<{ pot: number; cactus: number; flower: number }>((room, at, { pot, cactus, flower }) => {
	const { materials } = room;
	const whole = new Group();
	const add = (mesh: Mesh, y: number) => {
		mesh.position.y = y;
		whole.add(mesh);
	};
	add(new Mesh(materials.cylinder(0.25, 0.18, 0.34, 20), materials.matte(pot)), 0);
	add(new Mesh(materials.cylinder(0.28, 0.28, 0.08, 20), materials.matte(pot)), 0.16);
	add(new Mesh(materials.keep(new SphereGeometry(0.2, 14, 10).scale(1, 1.25, 1)), materials.matte(cactus)), 0.38);
	add(new Mesh(materials.keep(new SphereGeometry(0.07, 8, 6)), materials.matte(flower)), 0.65);
	room.loose(whole, [ColliderDesc.cylinder(0.2, 0.25).setDensity(1), ColliderDesc.ball(0.2).setTranslation(0, 0.4, 0).setDensity(0.2)], at, {
		kind: "cactus", radius: 0.3, foot: 0.18, height: 0.85, material: "floor",
	});
	return {};
});
