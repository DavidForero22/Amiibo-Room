import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Mesh, MeshStandardMaterial, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";

const RADIUS = 0.4;

/** A beach ball somebody left on the lawn. */
export const ball = defineObject<{ colors: readonly [string, string] }>((room, at, { colors }) => {
	const { materials } = room;
	const map = materials.paint(256, 64, (context, width, height) => {
		for (let i = 0; i < 6; i++) {
			context.fillStyle = colors[i % 2];
			context.fillRect((i * width) / 6, 0, width / 6 + 1, height);
		}
	});
	const mesh = new Mesh(
		materials.keep(new SphereGeometry(RADIUS, 28, 18)), materials.keep(new MeshStandardMaterial({ map, roughness: 0.45 }))
	);
	room.loose(
		mesh, [ColliderDesc.ball(RADIUS).setDensity(0.35).setRestitution(0.75)], at,
		{ kind: "ball", radius: RADIUS, foot: 0.1, height: RADIUS * 2, material: "soft" }
	);
	return {};
});
