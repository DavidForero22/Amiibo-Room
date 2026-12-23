import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Mesh, SphereGeometry } from "three";
import { defineObject } from "../engine/defineObject";
import { randomBetween } from "../engine/math";

const SIZE = 0.72;
const FLATNESS = 0.34;

/** Floor cushion: soft to land on, light to throw. */
export const cushion = defineObject<{ color: number }>((room, at, { color }) => {
	const { materials } = room;
	const mesh = new Mesh(materials.keep(squareSphere()), materials.matte(color, { roughness: 1 }));
	room.loose(
		mesh,
		[ColliderDesc.roundCuboid(0.45, 0.08, 0.45, 0.13).setDensity(0.35).setRestitution(0.05).setFriction(1)],
		at, { kind: "cushion", isFlat: true, radius: 0.6, height: 0.45, material: "soft" }, randomBetween(0, 6)
	);
	return {};
});

/** A sphere pushed towards its corners and flattened, like a stuffed pillow. */
const squareSphere = () => {
	const geometry = new SphereGeometry(SIZE, 28, 18);
	const { position } = geometry.attributes;
	const square = (value: number) => Math.sign(value) * Math.abs(value / SIZE) ** 0.62 * SIZE;
	for (let i = 0; i < position.count; i++) {
		position.setXYZ(i, square(position.getX(i)), position.getY(i) * FLATNESS, square(position.getZ(i)));
	}
	geometry.computeVertexNormals();
	return geometry;
};
