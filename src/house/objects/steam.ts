import { InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, Vector3 } from "three";
import type { LiveRoom } from "../engine/LiveRoom";
import { randomBetween, vec } from "../engine/math";

const COUNT = 36;
const DRAG = 1.6;

interface Cloud {
	life: number;
	seconds: number;
	size: number;
	position: Vector3;
	velocity: Vector3;
}

interface Puff {
	direction: Vector3;
	amount: number;
	/** Size of each cloud. */
	size?: number;
	/** How fast it rises. */
	rise?: number;
}

/** Soft clouds that spread and vanish: steam from a kettle or a toaster. */
export const createSteam = (room: LiveRoom, opacity = 0.16) => {
	const { materials } = room;
	const soft = materials.paint(64, 64, (context) => {
		const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
		gradient.addColorStop(0, "rgba(255,255,255,1)");
		gradient.addColorStop(1, "rgba(255,255,255,0)");
		context.fillStyle = gradient;
		context.fillRect(0, 0, 64, 64);
	});
	const mesh = new InstancedMesh(
		materials.keep(new PlaneGeometry(1, 1)),
		materials.keep(new MeshBasicMaterial({ map: soft, color: 0xe8f1f2, transparent: true, opacity, depthWrite: false })),
		COUNT
	);
	mesh.frustumCulled = false;
	mesh.visible = false;
	mesh.renderOrder = 2;
	room.group.add(mesh);
	materials.keep({ dispose: () => mesh.dispose() });

	const clouds: Cloud[] = Array.from({ length: COUNT }, () => ({
		life: 0, seconds: 1, size: 1, position: vec(), velocity: vec(),
	}));
	const pose = new Object3D();
	let next = 0;
	let lift = 0;

	room.onFrame((dt) => {
		if (!mesh.visible) return;
		pose.quaternion.copy(room.camera.camera.quaternion);
		clouds.forEach((cloud, i) => {
			cloud.life -= dt;
			cloud.velocity.multiplyScalar(Math.exp(-DRAG * dt));
			cloud.velocity.y += lift * dt;
			cloud.position.addScaledVector(cloud.velocity, dt);
			const age = 1 - Math.max(0, cloud.life) / cloud.seconds;
			pose.position.copy(cloud.position);
			pose.scale.setScalar(cloud.life > 0 ? cloud.size * Math.sin(Math.PI * Math.sqrt(age)) + 0.001 : 0);
			pose.updateMatrix();
			mesh.setMatrixAt(i, pose.matrix);
		});
		mesh.instanceMatrix.needsUpdate = true;
		mesh.visible = clouds.some(({ life }) => life > 0);
	});

	return {
		puff(from: Vector3, { direction, amount, size = 0.6, rise = 0.5 }: Puff) {
			lift = rise;
			for (let i = 0; i < amount; i++) {
				const cloud = clouds[next++ % COUNT];
				cloud.seconds = cloud.life = randomBetween(1, 2.2);
				cloud.size = size * randomBetween(0.7, 1.4);
				cloud.position.copy(from);
				cloud.velocity
					.copy(direction)
					.multiplyScalar(randomBetween(0.6, 1.2))
					.add(vec(randomBetween(-0.4, 0.4), randomBetween(-0.2, 0.3), randomBetween(-0.4, 0.4)));
			}
			mesh.visible = true;
		},
	};
};
