import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { ConeGeometry, Group, Mesh, SphereGeometry } from "three";
import { defineObject } from "../engine/defineObject";

/** The rubber duck. It is light and always floats upright. */
export const duck = defineObject<{ color: number; beak: number }>((room, at, { color, beak }) => {
	const { materials } = room;
	const rubber = materials.plastic(color, { roughness: 0.35 });
	const dark = materials.plastic(0x1b1b1f);
	const whole = new Group();
	const ball = (radius: number, material: typeof rubber, x: number, y: number, z: number) => {
		const mesh = new Mesh(materials.keep(new SphereGeometry(radius, 22, 16)), material);
		mesh.position.set(x, y, z);
		whole.add(mesh);
		return mesh;
	};
	ball(0.36, rubber, 0, 0, 0).scale.set(1.25, 0.85, 1);
	ball(0.25, rubber, 0.2, 0.42, 0);
	ball(0.13, rubber, -0.42, 0.16, 0).scale.set(1.3, 0.8, 1);
	for (const side of [-1, 1]) {
		ball(0.035, dark, 0.38, 0.49, side * 0.12);
		ball(0.18, rubber, -0.05, 0.05, side * 0.3).scale.set(1.3, 0.8, 0.45);
	}
	const bill = new Mesh(materials.keep(new ConeGeometry(0.11, 0.24, 14)), materials.plastic(beak));
	bill.position.set(0.49, 0.38, 0);
	bill.rotation.z = -Math.PI / 2;
	bill.scale.z = 1.3;
	whole.add(bill);

	const shapes = [
		ColliderDesc.ball(0.31).setDensity(0.6),
		ColliderDesc.ball(0.24).setTranslation(0.2, 0.42, 0).setDensity(0.1),
	];
	room.loose(whole, shapes, at, { kind: "duck", radius: 0.45, foot: 0.25, height: 0.7, material: "soft" }, -0.6);
	return {};
});
