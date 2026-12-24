import { Color, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry, type Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp, randomBetween, randomPick, vec } from "../../engine/math";
import { weather } from "../../objects/weather/weather";
import { stringLights } from "./stringLights";

const PER_ROCKET = 90;
const ROCKETS = 4;
const COLORS = [0xff5a4a, 0xffc04a, 0x5ad8ff, 0xb78aff, 0x7ae88a];

/** Box of rockets. They greet you when you come up with the whole collection, and at every tap. */
export const fireworks = defineObject<{ box: number; paper: number }>((room, { x, y, z }, { box, paper }) => {
	const { materials, sound, tweens } = room;
	const { mood } = room.get(weather);
	const crate = room.block([1, 0.5, 0.7], materials.matte(box, { roughness: 0.55 }), [x, y + 0.25, z], { corner: 0.02 });
	const sticks = [-0.3, -0.1, 0.1, 0.3].map((across, i) => {
		const card = materials.matte(i % 2 ? paper : 0xe8a03a);
		room.decor(materials.cylinder(0.001, 0.1, 0.16, 12), card, [x + across, y + 1.02, z]);
		return room.decor(materials.cylinder(0.07, 0.07, 0.5, 12), card, [x + across, y + 0.7, z]);
	});

	const sparks = Array.from({ length: PER_ROCKET * ROCKETS }, () => ({ life: 0, position: vec(), velocity: vec() }));
	const mesh = new InstancedMesh(materials.keep(new SphereGeometry(0.09, 6, 4)), materials.keep(new MeshBasicMaterial({ fog: false })), sparks.length);
	mesh.frustumCulled = false;
	mesh.visible = false;
	room.group.add(mesh);
	materials.keep({ dispose: () => mesh.dispose() });

	let next = 0;
	const explode = (at: Vector3) => {
		// Against a light sky, colour is seen better than brightness
		const color = new Color(randomPick(COLORS)).multiplyScalar(lerp(0.8, 2, mood.night));
		const first = next * PER_ROCKET;
		next = (next + 1) % ROCKETS;
		// With reduced motion, a quiet handful of lights
		const amount = tweens.reducedMotion ? PER_ROCKET / 5 : PER_ROCKET;
		for (let i = 0; i < amount; i++) {
			const spark = sparks[first + i];
			spark.life = randomBetween(1.3, 2.1);
			spark.position.copy(at);
			spark.velocity.set(randomBetween(-1, 1), randomBetween(-1, 1), randomBetween(-1, 1)).setLength(randomBetween(5.5, 7));
			mesh.setColorAt(first + i, color);
		}
		mesh.instanceColor!.needsUpdate = true;
		mesh.visible = true;
		sound.boom();
		sound.crackle();
	};
	const launch = (count: number) => {
		for (let i = 0; i < count; i++) {
			room.after(i * 0.55, () => sound.whistle(0.5));
			room.after(i * 0.55 + 0.6, () => explode(vec(randomBetween(-13, 9), randomBetween(9, 13), randomBetween(-26, -20))));
		}
	};

	const pose = new Object3D();
	let isBusy = false;
	const fire = () => {
		if (isBusy) return;
		isBusy = true;
		launch(ROCKETS);
		room.after(ROCKETS * 0.55 + 1, () => (isBusy = false));
	};
	room.after(1.6, fire);
	return {
		label: "house.roof.objects.fireworks",
		touch: [crate, ...sticks],
		onTap: () => {
			if (!isBusy) room.achieve("grandFinale");
			if (room.get(stringLights).isOn() && room.figures.length >= 10) room.achieve("rooftopParty");
			fire();
		},
		onFrame: (dt) => {
			if (!mesh.visible) return;
			sparks.forEach((spark, i) => {
				spark.life -= dt;
				if (spark.life > 0) {
					spark.velocity.multiplyScalar(Math.exp(-1.5 * dt));
					spark.velocity.y -= 2.2 * dt;
					spark.position.addScaledVector(spark.velocity, dt);
				}
				pose.position.copy(spark.position);
				pose.scale.setScalar(Math.max(0, Math.min(1, spark.life * 1.4)));
				pose.updateMatrix();
				mesh.setMatrixAt(i, pose.matrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
			mesh.visible = sparks.some(({ life }) => life > 0);
		},
	};
});
