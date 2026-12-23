import { Group, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";
import { createSparks } from "../../objects/sparks";
import { planter } from "./planter";

const DROPS = 40;
const TILT = 0.75;

/** The can goes over the plants by itself, one after another. Tap it and watch them grow. */
export const wateringCan = defineObject<{ color: number }>((room, at, { color }) => {
	const { materials, sound, tweens } = room;
	const can = new Group();
	can.position.copy(at);
	room.group.add(can);
	const tin = materials.matte(color, { roughness: 0.55 });
	const part = { parent: can };
	room.decor(materials.cylinder(0.27, 0.3, 0.5, 24), tin, [0, 0.25, 0], part);
	room.decor(materials.cylinder(0.045, 0.07, 0.7, 10), tin, [-0.46, 0.36, 0], { ...part, rotation: [0, 0, 0.95] });
	room.decor(materials.cylinder(0.13, 0.05, 0.12, 16), tin, [-0.77, 0.6, 0], { ...part, rotation: [0, 0, 0.95] });
	room.decor(new TorusGeometry(0.22, 0.03, 6, 18, Math.PI), tin, [0, 0.48, 0], part);
	room.decor(new TorusGeometry(0.17, 0.03, 6, 16, Math.PI), tin, [0.27, 0.27, 0], { ...part, rotation: [0, 0, -Math.PI / 2] });

	const water = new InstancedMesh(
		materials.keep(new SphereGeometry(0.03, 6, 4).scale(1, 2.2, 1)), materials.keep(new MeshBasicMaterial({ color: 0xbfe2f2 })), DROPS
	);
	water.frustumCulled = false;
	water.visible = false;
	room.group.add(water);
	materials.keep({ dispose: () => water.dispose() });
	const drops = Array.from({ length: DROPS }, () => ({ position: vec(0, -5, 0), speed: 0, floor: 0 }));
	const pose = new Object3D();
	let next = 0;
	let isPouring = false;

	const petals = createSparks(room, [0xffd6a0, 0xf5a3b5, 0xbfe0a0]);
	const spots = room.get(planter).spots;
	let isBusy = false;
	const moveTo = (goal: Vector3, seconds: number) => {
		const from = can.position.clone();
		return tweens.run(seconds, (t) => can.position.lerpVectors(from, goal, t));
	};
	const tilt = (goal: number) => {
		const from = can.rotation.z;
		return tweens.run(0.25, (t) => (can.rotation.z = from + (goal - from) * t));
	};
	return {
		label: "house.greenhouse.objects.can",
		touch: [can],
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			sound.pickUp();
			let bloomed = false;
			for (const [i, spot] of spots.entries()) {
				await moveTo(spot.clone().add(vec(0.85, 0.35, 0.1)), i ? 0.4 : 0.7);
				await tilt(TILT);
				isPouring = true;
				sound.fizz(0.09, 0.8);
				await tweens.wait(0.55);
				if (room.get(planter).water(i)) {
					bloomed = true;
					petals.burst(spot, vec(0, 0.6, 0.6), 2, 1);
					sound.note(523 * [1, 1.25, 1.5, 2][i % 4], 0.16);
				}
				isPouring = false;
				await tilt(0);
			}
			if (bloomed) {
				sound.fanfare(523);
				room.achieve("spring");
				room.achieve("constantGardener");
			}
			await moveTo(at, 0.8);
			sound.knock("metal", 3, "metal");
			isBusy = false;
		},
		onFrame: (dt) => {
			if (isPouring) {
				for (let i = 0; i < 2; i++) {
					const drop = drops[next++ % DROPS];
					drop.position.set(can.position.x - 0.92 + randomBetween(-0.12, 0.12), can.position.y - 0.12, can.position.z + randomBetween(-0.1, 0.1));
					drop.speed = randomBetween(0.5, 1.5);
					drop.floor = can.position.y - 1.75;
				}
				water.visible = true;
			}
			if (!water.visible) return;
			let isFalling = false;
			drops.forEach((drop, i) => {
				drop.speed += 14 * dt;
				drop.position.y -= drop.speed * dt;
				const isSeen = drop.position.y > drop.floor;
				isFalling ||= isSeen;
				pose.position.copy(drop.position);
				pose.scale.setScalar(isSeen ? 1 : 0);
				pose.updateMatrix();
				water.setMatrixAt(i, pose.matrix);
			});
			water.instanceMatrix.needsUpdate = true;
			water.visible = isPouring || isFalling;
		},
	};
});
