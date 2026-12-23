import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";

const KINDS = {
	orange: { color: 0xe8832a, radius: 0.19, roughness: 0.75 },
	apple: { color: 0xb8322a, radius: 0.17, roughness: 0.25 },
};

/** Round, so it rolls off the table sooner or later. */
export const fruit = defineObject<{ kind: keyof typeof KINDS }>((room, at, { kind }) => {
	const { materials } = room;
	const { color, radius, roughness } = KINDS[kind];
	const stem = new Mesh(materials.cylinder(0.012, 0.018, 0.08, 8), materials.plastic(0x4a3320, { roughness }));
	stem.position.y = radius;
	const mesh = new Group();
	mesh.add(new Mesh(materials.keep(new SphereGeometry(radius, 24, 16)), materials.plastic(color, { roughness })), stem);
	room.loose(
		mesh, [ColliderDesc.ball(radius).setDensity(0.9).setRestitution(0.35).setFriction(0.8)],
		at, { kind, radius, height: radius * 2, material: "soft" }
	);
	return {};
});
