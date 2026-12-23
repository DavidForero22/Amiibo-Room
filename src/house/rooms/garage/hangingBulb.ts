import { Group, SphereGeometry, SpotLight, Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import { linear } from "../../engine/math";
import { createStreak } from "../../achievements/scene";

/** Bare bulb on a long cable. Tap it and it swings as it switches, shadows and all. `at` is the bulb. */
export const hangingBulb = defineObject<{ light: number }>((room, at, { light }) => {
	const { materials, tweens } = room;
	const { height } = room.definition.bounds;
	const drop = height - at.y;
	const dark = materials.matte(0x17120f);
	const cable = new Group();
	cable.position.set(at.x, height, at.z);
	room.group.add(cable);
	const hung = { parent: cable, castShadow: false };
	room.decor(materials.cylinder(0.018, 0.018, drop - 0.3, 6), dark, [0, -(drop - 0.3) / 2, 0], hung);
	const holder = room.decor(materials.cylinder(0.07, 0.1, 0.24, 16), dark, [0, -drop + 0.28, 0], hung);
	const glow = materials.glow(light, 4);
	const bulb = room.decor(new SphereGeometry(0.19, 20, 14), glow, [0, -drop, 0], hung);

	const beam = new SpotLight(light, 36, 22, 1.2, 0.8, 0.9);
	beam.castShadow = true;
	beam.shadow.bias = -0.0004;
	beam.shadow.normalBias = 0.02;
	beam.shadow.camera.near = 0.6;
	beam.target.position.set(at.x + 0.3, 0, at.z - 1.9);
	room.scene.add(beam.target);
	room.shadowLight = beam;
	const power = room.lamp({ lights: [beam], glows: [glow] });

	const end = new Vector3();
	const swing = (angle: number) => {
		cable.rotation.z = angle;
		cable.updateMatrixWorld();
		beam.position.copy(cable.localToWorld(end.set(0, -drop - 0.25, 0)));
	};
	swing(0);
	// On and off five times
	const isDancing = createStreak(room, 10, 2);
	return {
		label: "house.garage.objects.bulb",
		touch: [bulb, holder],
		onTap: () => {
			room.tapLamp(power);
			if (isDancing()) room.achieve("pendulum");
			if (!tweens.reducedMotion) void tweens.run(4.5, (t) => swing(Math.sin(t * Math.PI * 7) * 0.34 * (1 - t) ** 2), linear);
		},
	};
});
