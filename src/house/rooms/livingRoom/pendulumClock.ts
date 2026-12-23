import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group } from "three";
import { defineObject } from "../../engine/defineObject";
import { buildClockFace } from "../../objects/clockFace";

const SIZE = { width: 1.15, height: 4.5, depth: 0.7 };
const CASE = 0.12;

interface PendulumClockOptions {
	wood: number;
	backing: number;
	brass: number;
}

/** Tall clock with the real time. Tap it and it strikes the hour. */
export const pendulumClock = defineObject<PendulumClockOptions>((room, at, { wood, backing, brass }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const { width, height, depth } = SIZE;
	const front = z + depth / 2;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const gold = materials.matte(brass, { roughness: 0.5 });
	const box = { corner: 0.02 };

	// Base and head, with the open case of the pendulum between them
	const base = room.block([width, 1, depth], timber, [x, y + 0.5, z], box);
	const head = room.block([width, 1.25, depth], timber, [x, y + height - 0.62, z], { ...box, surface: "wood" });
	room.block([width + 0.16, 0.12, depth + 0.1], timber, [x, y + height + 0.06, z], { ...box, surface: "wood" });
	const middle = (height - 0.25) / 2;
	const tall = height - 2.2;
	for (const side of [-1, 1]) {
		room.block([CASE, tall, depth - 0.1], timber, [x + side * (width / 2 - 0.14), y + middle, z], box);
	}
	const panel = room.block([width - 0.3, tall, 0.1], materials.matte(backing, { roughness: 0.6 }), [x, y + middle, z - 0.2], box);
	room.collider(ColliderDesc.cuboid(width / 2, tall / 2, depth / 2), [x, y + middle, z]);
	const showTime = buildClockFace(room, [x, y + height - 0.62, front + 0.01], 0.46, brass);

	const pendulum = new Group();
	pendulum.position.set(x, y + height - 1.2, z + 0.1);
	room.group.add(pendulum);
	const hung = { parent: pendulum, castShadow: false };
	room.decor(materials.box(0.04, 1.75, 0.02, 0.005), gold, [0, -0.87, 0], hung);
	room.decor(materials.cylinder(0.24, 0.24, 0.05, 28), gold, [0, -1.75, 0.02], { ...hung, rotation: [Math.PI / 2, 0, 0] });

	let isStriking = false;
	return {
		label: "house.livingRoom.objects.clock",
		touch: [base, head, panel],
		onTap: () => {
			if (isStriking) return;
			isStriking = true;
			const strikes = new Date().getHours() % 12 || 12;
			for (let i = 0; i < strikes; i++) room.after(i * 0.75, () => sound.bell());
			room.after(strikes * 0.75, () => (isStriking = false));
		},
		onFrame: () => {
			showTime();
			// One second each way, like the real ones
			if (!room.tweens.reducedMotion) pendulum.rotation.z = Math.sin(room.time * Math.PI) * 0.09;
		},
	};
});
