import { CatmullRomCurve3, MeshBasicMaterial, RepeatWrapping, TubeGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";
import { createSteam } from "../../objects/steam";

/** From the wall to the middle of the head. */
const REACH = 0.8;
const HEAD = 0.34;

interface ShowerOptions {
	metal: number;
	/** From its head down to where the water ends. */
	fall: number;
}

interface ShowerApi {
	isRunning: () => boolean;
}

/** Tap it to open or close the hot water. `at` is where its pipe leaves the wall on the right. */
export const shower = defineObject<ShowerOptions, ShowerApi>((room, at, { metal, fall }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const brass = materials.plastic(metal, { metalness: 0.7, roughness: 0.25 });
	const mouth = vec(x - REACH, y - 0.1, z);

	const arm = new CatmullRomCurve3([
		vec(x - 0.12, y - 2, z), vec(x - 0.12, y - 0.1, z), vec(x - 0.3, y + 0.24, z), vec(x - 0.6, y + 0.26, z), vec(mouth.x, mouth.y + 0.1, z),
	], false, "catmullrom", 0.35);
	const parts = [
		room.decor(new TubeGeometry(arm, 24, 0.05, 8), brass, [0, 0, 0]),
		room.decor(materials.cylinder(HEAD, 0.12, 0.16, 20), brass, [mouth.x, mouth.y + 0.06, z], { rotation: [Math.PI, 0, 0] }),
		room.decor(materials.cylinder(0.17, 0.17, 0.12, 16), brass, [x - 0.14, y - 2, z], { rotation: [0, 0, Math.PI / 2] }),
		room.decor(materials.box(0.09, 0.1, 0.62, 0.04), brass, [x - 0.24, y - 2, z]),
	];

	// Every thread of water, painted once and sliding down
	const threads = materials.paint(128, 128, (context) => {
		for (let i = 0; i < 26; i++) {
			context.fillStyle = `rgba(222,242,246,${randomBetween(0.35, 0.9)})`;
			const from = randomBetween(0, 128);
			for (const turn of [0, -128]) context.fillRect((i * 128) / 26, from + turn, 1.6, randomBetween(60, 100));
		}
	});
	threads.wrapS = threads.wrapT = RepeatWrapping;
	threads.repeat.set(2, 1.4);
	const water = room.decor(
		materials.cylinder(HEAD * 0.86, HEAD * 1.15, fall, 18),
		new MeshBasicMaterial({ map: threads, transparent: true, opacity: 0.55, depthWrite: false }),
		[mouth.x, mouth.y - fall / 2, z], { castShadow: false, receiveShadow: false, moves: true }
	);
	water.visible = false;
	const steam = createSteam(room, 0.13);
	let untilSound = 0;
	let untilSteam = 0;

	return {
		label: "house.bathroom.objects.shower",
		touch: parts,
		onTap: () => {
			water.visible = !water.visible;
			untilSound = 0;
			sound.clunk();
		},
		onFrame: (dt) => {
			if (!water.visible) return;
			threads.offset.y += dt * 2.6;
			untilSound -= dt;
			if (untilSound <= 0) {
				untilSound = 0.4;
				if (room.power === 1) sound.fizz(0.07, 0.6);
			}
			untilSteam -= dt;
			if (untilSteam > 0 || room.tweens.reducedMotion) return;
			untilSteam = 0.35;
			const from = vec(mouth.x + randomBetween(-0.6, 0.3), mouth.y - fall + 0.3, z + randomBetween(-0.4, 0.4));
			steam.puff(from, { direction: vec(0, 0.8, 0), amount: 2, size: 1.1, rise: 0.6 });
		},
		api: { isRunning: () => water.visible },
	};
});
