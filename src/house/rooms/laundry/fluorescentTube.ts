import { SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";

/** A tube that never quite works. It is the room's only light with shadows. */
export const fluorescentTube = defineObject<{ casing: number; light: number }>((room, at, { casing, light }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const { height } = room.definition.bounds;
	const metal = materials.matte(casing);
	const still = { castShadow: false };
	const glow = materials.glow(light, 1.7);
	const body = room.decor(materials.box(4, 0.16, 0.5, 0.05), metal, [x, y + 0.16, z], still);
	const tube = room.decor(materials.cylinder(0.09, 0.09, 3.7, 14), glow, [x, y, z], { ...still, rotation: [0, 0, Math.PI / 2] });
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.12, 0.26, 0.24, 0.03), metal, [x + side * 1.88, y, z], still);
		room.decor(materials.cylinder(0.02, 0.02, height - y - 0.2, 8), metal, [x + side * 1.4, (height + y + 0.2) / 2, z], still);
	}

	const beam = new SpotLight(light, 30, 22, 1.2, 0.8, 0.9);
	beam.position.set(x, y - 0.2, z);
	beam.target.position.set(x - 1.2, 0, z - 1.8);
	beam.castShadow = true;
	beam.shadow.bias = -0.0004;
	beam.shadow.normalBias = 0.02;
	beam.shadow.camera.near = 0.6;
	room.scene.add(beam.target);
	room.shadowLight = beam;
	const power = room.switchable({ lights: [beam], glows: [glow] });

	let next = 5;
	return {
		label: "house.laundry.objects.tube",
		touch: [body, tube],
		onTap: () => room.tapLamp(power),
		onFrame: () => {
			if (!power.on || room.tweens.reducedMotion || room.time < next) return;
			next = room.time + randomBetween(9, 22);
			power.flicker(0.3);
			sound.tick();
		},
	};
});
