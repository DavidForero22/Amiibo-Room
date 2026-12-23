import { defineObject } from "../../engine/defineObject";
import { approach } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { hangingPlants } from "./hangingPlants";
import { planter } from "./planter";

const SPEED = 9;

/** Ceiling fan. Tap it and its breeze reaches every leaf. */
export const ceilingFan = defineObject<{ wood: number; metal: number }>((room, { x, y, z }, { wood, metal }) => {
	const { materials, sound } = room;
	const { height } = room.definition.bounds;
	const dark = materials.matte(metal);
	room.decor(materials.cylinder(0.04, 0.04, height - y, 10), dark, [x, (height + y) / 2, z], { castShadow: false });
	const rotor = groupAt(room, x, y, z);
	const part = { parent: rotor, castShadow: false };
	const hub = room.decor(materials.cylinder(0.2, 0.15, 0.24, 20), dark, [0, 0, 0], part);
	const blades = [0, 1, 2, 3].map((i) => {
		const angle = (i / 4) * Math.PI * 2;
		return room.decor(materials.box(1.35, 0.04, 0.34, 0.02), materials.matte(wood), [Math.cos(angle) * 0.86, 0, -Math.sin(angle) * 0.86], { ...part, rotation: [0, angle, 0] });
	});
	rotor.rotation.y = 0.4;

	let isOn = false;
	let speed = 0;
	return {
		label: "house.greenhouse.objects.fan",
		touch: [hub, ...blades],
		onTap: () => {
			isOn = !isOn;
			sound.tick();
			if (isOn) sound.hum(2);
		},
		onFrame: (dt) => {
			speed = approach(speed, isOn ? SPEED : 0, 0.9, dt);
			if (speed < 0.02) return;
			rotor.rotation.y += speed * dt;
			room.get(planter).sway(speed / SPEED);
			room.get(hangingPlants).sway(speed / SPEED);
		},
	};
});
