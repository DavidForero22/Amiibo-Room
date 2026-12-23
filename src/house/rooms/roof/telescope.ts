import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import type { Sky } from "../../engine/sky";
import { groupAt } from "../../objects/leaves";
import { weather } from "../../objects/weather/weather";
import { buildSights } from "./sights";

/** What it shows, whatever the weather: it sees through clouds and daylight. */
const CLEAR_NIGHT: Sky = { sunHeight: -30, sunSide: 0, weather: "clear", strength: 0 };

/** Telescope on a tripod. Tap it to look through it, and go from one thing in the sky to the next. */
export const telescope = defineObject<{ tube: number; brass: number; legs: number }>((room, { x, y, z }, { tube, brass, legs }) => {
	const { materials, sound, camera } = room;
	const outside = room.get(weather);
	const timber = materials.matte(legs, { roughness: 0.55 });
	const metal = materials.matte(brass, { roughness: 0.55 });
	const top = y + 1.75;
	for (let i = 0; i < 3; i++) {
		const angle = (i / 3) * Math.PI * 2 + 0.5;
		const lean = 0.3;
		const leg = room.decor(materials.box(0.09, 1.86, 0.09, 0.02), timber, [
			x + Math.sin(angle) * 0.28, y + 0.88, z + Math.cos(angle) * 0.28,
		]);
		leg.rotation.set(-lean, angle, 0, "YXZ");
	}
	room.solid(materials.cylinder(0.14, 0.16, 0.22, 16), metal, [x, top, z], { round: true });

	const mount = groupAt(room, x, top + 0.22, z);
	const part = { parent: mount };
	const lying = { ...part, rotation: [Math.PI / 2, 0, 0] } as const;
	const paint = materials.matte(tube, { roughness: 0.55 });
	const pieces = [
		room.decor(materials.cylinder(0.17, 0.2, 1.5, 24), paint, [0, 0, -0.35], lying),
		room.decor(materials.cylinder(0.12, 0.12, 0.5, 20), paint, [0, 0, 0.6], lying),
		room.decor(materials.cylinder(0.225, 0.225, 0.12, 24), metal, [0, 0, -1.08], lying),
		room.decor(materials.cylinder(0.14, 0.14, 0.08, 20), metal, [0, 0, 0.42], lying),
		room.decor(materials.cylinder(0.075, 0.095, 0.16, 16), metal, [0, 0, 0.9], lying),
	];

	const sights = buildSights(room);
	const CONSTELLATION = sights.length - 1;
	const eye = vec(x, top + 0.6, z + 1.6);
	const aim = (index: number) => {
		mount.lookAt(mount.position.clone().multiplyScalar(2).sub(sights[index].at));
	};
	aim(0);

	let index = 0;
	let isMoving = false;
	let leave = () => {};
	const look = async (at: number) => {
		isMoving = true;
		index = at;
		aim(index);
		sound.whoosh(10);
		const { at: goal, distance } = sights[index];
		const from = eye.clone().sub(goal).setLength(distance).add(goal);
		await camera.moveTo(from, goal, 1.5);
		sound.note([523, 659, 784][index % 3], 0.12);
		room.achieve("astronomer", String(index));
		if (index === CONSTELLATION) room.achieve("lostConstellation");
		isMoving = false;
	};
	return {
		label: "house.roof.objects.telescope",
		touch: pieces,
		onTap: () => {
			const watch = async () => {
				const isOver = new Promise<void>((resolve) => (leave = resolve));
				await camera.moveTo(eye, vec(x, top + 0.3, z), 0.7);
				outside.instead = CLEAR_NIGHT;
				await look(0);
				await isOver;
				outside.instead = undefined;
				aim(0);
			};
			void room.playGame({
				label: "house.roof.nextSight",
				press: () => {
					if (!isMoving) void look((index + 1) % sights.length);
				},
				leave: () => {
					if (!isMoving) leave();
				},
			}, watch);
		},
	};
});
