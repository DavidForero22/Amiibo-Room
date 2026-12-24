import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh, Quaternion, TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import { randomBetween, vec } from "../../engine/math";
import { mergeStatics } from "../../engine/mergeStatics";
import type { Item } from "../../engine/Item";

const RADIUS = 0.58;
const WIDTH = 0.4;

interface TyresOptions {
	rubber: number;
	rim: number;
	/** Where the loose one waits, from the pile. */
	loose: readonly [number, number];
}

/** A pile of two tyres, with room for one figure, and a loose one. Tap the pile and the loose one goes for a roll. */
export const tyres = defineObject<TyresOptions>((room, { x, y, z }, { rubber, rim, loose }) => {
	const { sound } = room;
	const pile = [0, 1].map((i) => {
		const tyre = buildTyre(room, rubber, rim);
		// These two never come apart
		mergeStatics(tyre.children as Mesh[]).forEach((made) => room.materials.keep(made));
		tyre.rotation.x = Math.PI / 2;
		tyre.position.set(x + i * 0.05, y + WIDTH * (i + 0.5), z - i * 0.04);
		room.group.add(tyre);
		return tyre;
	});
	const top = y + WIDTH * 2;
	room.collider(ColliderDesc.cylinder(WIDTH, RADIUS), [x, y + WIDTH, z]);
	room.surfaces.push({ y: top, left: x - RADIUS, right: x + RADIUS, back: z - RADIUS, front: z + RADIUS, material: "soft", radius: RADIUS });
	room.slotRow([x, top + 0.01, z], [x, top + 0.01, z], 1);

	// Neither lying nor standing does it look like the pile's own
	const isOnPile = ({ isResting, position }: Item) =>
		isResting && position.y > top + 0.1 && Math.hypot(position.x - x, position.z - z) < RADIUS;

	const lying = new Quaternion().setFromAxisAngle(vec(1, 0, 0), Math.PI / 2);
	const roller = room.loose(
		buildTyre(room, rubber, rim),
		[ColliderDesc.cylinder(WIDTH / 2, RADIUS).setRotation(lying).setDensity(0.8).setFriction(1).setRestitution(0.4)],
		vec(x + loose[0], y + RADIUS + 0.01, z + loose[1]), { kind: "tyre", radius: RADIUS, height: RADIUS * 2, material: "soft" }
	);
	room.every(0.5, () => {
		if (isOnPile(roller)) room.achieve("backOnThePile");
	});
	return {
		label: "house.garage.objects.tyres",
		touch: pile,
		onTap: async () => {
			sound.knock("soft", 8, "soft");
			if (roller.isGuided) return;
			const { left, right, front } = room.definition.bounds;
			const { position } = roller;
			// Stood up first, wherever it has ended
			const start = vec(position.x, y + RADIUS + 0.01, Math.min(front - 0.8, Math.max(position.z, z)));
			await roller.flyTo(start, 0, { arc: 0.4, duration: 0.35 });
			if (roller.isHeld) return;
			const way = start.x > (left + right) / 2 ? -1 : 1;
			const speed = randomBetween(7, 9);
			roller.launch(vec(way * speed, 0, 0), vec(0, 0, (-way * speed) / RADIUS));
		},
	};
});

/** Its axle points towards you. */
const buildTyre = (room: LiveRoom, rubber: number, rim: number) => {
	const { materials } = room;
	const tyre = new Group();
	const black = materials.matte(rubber);
	const band = new Mesh(materials.cylinder(RADIUS - 0.02, RADIUS - 0.02, WIDTH - 0.14, 28), black);
	const hub = new Mesh(materials.cylinder(0.26, 0.26, WIDTH - 0.1, 20), materials.matte(rim));
	band.rotation.x = hub.rotation.x = Math.PI / 2;
	tyre.add(band, hub);
	for (const side of [-1, 1]) {
		const wall = new Mesh(materials.keep(new TorusGeometry(RADIUS - 0.14, 0.13, 8, 28)), black);
		wall.position.z = side * (WIDTH / 2 - 0.13);
		tyre.add(wall);
	}
	for (let i = 0; i < 5; i++) {
		const bolt = new Mesh(materials.cylinder(0.035, 0.035, WIDTH - 0.06, 8), black);
		const angle = (i / 5) * Math.PI * 2;
		bolt.position.set(Math.cos(angle) * 0.15, Math.sin(angle) * 0.15, 0);
		bolt.rotation.x = Math.PI / 2;
		tyre.add(bolt);
	}
	tyre.traverse((part) => (part.castShadow = part.receiveShadow = true));
	return tyre;
};
