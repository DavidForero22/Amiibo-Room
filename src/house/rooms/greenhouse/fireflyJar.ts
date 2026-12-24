import { InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PointLight, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { approach, randomBetween, vec } from "../../engine/math";

const COUNT = 26;

/** Jar full of fireflies. Tap it to let them out, and again to call them back. */
export const fireflyJar = defineObject<{ light: number; lid: number }>((room, { x, y, z }, { light, lid }) => {
	const { materials, sound, tweens } = room;
	const { left, right, back, front } = room.definition.bounds;
	const clear = new MeshStandardMaterial({ color: 0xdff2e6, transparent: true, opacity: 0.24, roughness: 0.1, depthWrite: false });
	const glass = room.decor(materials.cylinder(0.27, 0.27, 0.6, 24), clear, [x, y + 0.3, z], { castShadow: false });
	const cap = room.decor(materials.cylinder(0.24, 0.24, 0.1, 24), materials.matte(lid), [x, y + 0.65, z]);

	const swarm = new InstancedMesh(
		materials.keep(new SphereGeometry(0.035, 8, 6)), materials.keep(new MeshBasicMaterial({ color: 0xffffff })), COUNT
	);
	(swarm.material as MeshBasicMaterial).color.set(light).multiplyScalar(2.4);
	swarm.frustumCulled = false;
	room.group.add(swarm);
	materials.keep({ dispose: () => swarm.dispose() });

	const lamp = new PointLight(light, 5, 6, 1.6);
	lamp.position.set(x, y + 0.6, z + 0.5);
	const power = room.switchable({ lights: [lamp] });

	const flies = Array.from({ length: COUNT }, () => ({
		jar: vec(randomBetween(-0.16, 0.16), randomBetween(0.1, 0.5), randomBetween(-0.16, 0.16)).add(vec(x, y, z)),
		wild: vec(randomBetween(left + 1, right - 1), randomBetween(1.2, 5.6), randomBetween(back + 0.8, front - 1.5)),
		pace: randomBetween(0.4, 0.9),
		phase: randomBetween(0, 20),
	}));
	const pose = new Object3D();
	let isOut = false;
	/** 0 in the jar, 1 all over the greenhouse. */
	let spread = 0;
	return {
		label: "house.greenhouse.objects.fireflies",
		touch: [glass, cap],
		onTap: () => {
			isOut = !isOut;
			if (isOut && room.lamps.every((lamp) => lamp.works && !lamp.on)) room.achieve("livingLights");
			sound.pop();
			power.flicker(0.3);
			[0, 0.12, 0.24].forEach((delay, i) => room.after(delay, () => sound.note(isOut ? 880 + i * 220 : 1320 - i * 220, 0.06)));
		},
		onFrame: (dt) => {
			spread = approach(spread, isOut ? 1 : 0, 1.4, dt);
			const time = tweens.reducedMotion ? 0 : room.time;
			flies.forEach(({ jar, wild, pace, phase }, i) => {
				const reach = 0.03 + spread * 0.7;
				pose.position.lerpVectors(jar, wild, spread).add(vec(
					Math.sin(time * pace + phase) * reach, Math.sin(time * pace * 1.6 + phase * 2) * reach * 0.6, Math.cos(time * pace * 1.2 + phase) * reach
				));
				pose.scale.setScalar(0.45 + 0.75 * Math.max(0, Math.sin(time * pace * 2.4 + phase)) + spread * 0.3);
				pose.updateMatrix();
				swarm.setMatrixAt(i, pose.matrix);
			});
			swarm.instanceMatrix.needsUpdate = true;
		},
	};
});
