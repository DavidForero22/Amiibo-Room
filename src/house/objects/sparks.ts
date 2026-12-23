import {
	Color,
	DoubleSide,
	Euler,
	InstancedMesh,
	MeshBasicMaterial,
	Object3D,
	PlaneGeometry,
	Vector3,
} from "three";
import type { LiveRoom } from "../engine/LiveRoom";
import { clamp, randomBetween, randomPick, vec } from "../engine/math";

const COUNT = 260;
const GRAVITY = 2;
const DRAG = 2.1;

interface Spark {
	life: number;
	position: Vector3;
	velocity: Vector3;
	rotation: Euler;
	spin: Vector3;
}

/** Glowing confetti that floats down and settles on the furniture. */
export const createSparks = (room: LiveRoom, colors: readonly number[]) => {
	const mesh = new InstancedMesh(
		room.materials.keep(new PlaneGeometry(0.06, 0.06)),
		room.materials.keep(new MeshBasicMaterial({ side: DoubleSide })),
		COUNT
	);
	mesh.frustumCulled = false;
	mesh.visible = false;
	room.group.add(mesh);
	room.materials.keep({ dispose: () => mesh.dispose() });

	const around = (reach: number) => randomBetween(-reach, reach);
	const sparks: Spark[] = Array.from({ length: COUNT }, () => ({
		life: 0, position: vec(), velocity: vec(), rotation: new Euler(), spin: vec(),
	}));
	const pose = new Object3D();

	room.onFrame((dt) => {
		if (!mesh.visible) return;
		sparks.forEach((spark, i) => {
			spark.life -= dt;
			if (spark.life > 0) move(room, spark, dt);
			pose.position.copy(spark.position);
			pose.rotation.copy(spark.rotation);
			pose.scale.setScalar(clamp(spark.life * 1.5, 0, 1));
			pose.updateMatrix();
			mesh.setMatrixAt(i, pose.matrix);
		});
		mesh.instanceMatrix.needsUpdate = true;
		mesh.visible = sparks.some(({ life }) => life > 0);
	});

	return {
		burst(from: Vector3, direction: Vector3, power: number, spread: number) {
			const color = new Color();
			// With reduced motion, a few sparks instead of a shower
			const amount = room.tweens.reducedMotion ? 0.2 : 1;
			sparks.forEach((spark, i) => {
				spark.life = i < COUNT * amount ? randomBetween(4, 7) : 0;
				spark.position.copy(from);
				spark.velocity
					.set(around(1), randomBetween(-0.4, 1), around(1))
					.multiplyScalar(power * spread * 0.6)
					.addScaledVector(direction, randomBetween(0.35, 1) * power);
				spark.rotation.set(around(3), around(3), around(3));
				spark.spin.set(around(9), around(9), around(9));
				mesh.setColorAt(i, color.set(randomPick(colors)).multiplyScalar(2.2));
			});
			if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
			mesh.visible = true;
		},
	};
};

const move = (room: LiveRoom, { position, velocity, rotation, spin }: Spark, dt: number) => {
	const ground = (room.surfaceBelow(position)?.y ?? -20) + 0.02;
	if (position.y <= ground && velocity.y <= 0) return;
	velocity.multiplyScalar(Math.exp(-DRAG * dt));
	velocity.y -= GRAVITY * dt;
	position.addScaledVector(velocity, dt);
	rotation.set(rotation.x + spin.x * dt, rotation.y + spin.y * dt, rotation.z + spin.z * dt);
	if (position.y <= ground) {
		position.y = ground;
		rotation.set(-Math.PI / 2, 0, 0);
	}
};
