import { Color, Group, SphereGeometry, type BufferGeometry, type Object3D } from "three";
import type { LiveRoom } from "../engine/LiveRoom";
import { randomBetween, type Triple } from "../engine/math";

const shapes = new WeakMap<LiveRoom, BufferGeometry>();

/** One leaf, pointing up from its stalk. */
const shapeOf = (room: LiveRoom) => {
	const shape = shapes.get(room) ?? new SphereGeometry(0.5, 7, 5).translate(0, 0.5, 0).scale(0.34, 1, 0.07);
	shapes.set(room, shape);
	return shape;
};

interface TuftOptions {
	/** Length of the longest leaf. */
	size: number;
	leaves: number;
	color: number;
	/** How far they open: 0 is straight up. */
	open?: number;
	/** Where they come out, from the middle of `parent`. */
	at?: Triple;
}

/** A tuft of leaves of a plant. */
export const buildTuft = (room: LiveRoom, parent: Object3D, { size, leaves, color, open = 0.9, at = [0, 0, 0] }: TuftOptions) => {
	for (let i = 0; i < leaves; i++) {
		const green = room.materials.matte(new Color(color).multiplyScalar(0.85 + (i % 3) * 0.14).getHex());
		const leaf = room.decor(shapeOf(room), green, at, { parent });
		leaf.scale.setScalar(size * randomBetween(0.65, 1));
		leaf.rotation.set(open * randomBetween(0.45, 1), (i / leaves) * Math.PI * 2 + randomBetween(-0.2, 0.2), 0, "YXZ");
	}
};

/** An empty group in the room, to grow or hang things from. */
export const groupAt = (room: LiveRoom, x: number, y: number, z: number) => {
	const group = new Group();
	group.position.set(x, y, z);
	room.group.add(group);
	return group;
};
