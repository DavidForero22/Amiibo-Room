import { SphereGeometry, SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** Milk glass globe on the ceiling. It is the room's only light with shadows. */
export const globeLamp = defineObject<{ metal: number; light: number }, { isOn: () => boolean }>((room, at, { metal, light }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const { height } = room.definition.bounds;
	const brass = materials.plastic(metal, { metalness: 0.6 });
	const still = { castShadow: false };
	const base = room.decor(materials.cylinder(0.32, 0.36, 0.1, 28), brass, [x, height - 0.05, z], still);
	room.decor(materials.cylinder(0.04, 0.04, height - y, 10), brass, [x, (height + y) / 2, z], still);
	room.decor(materials.cylinder(0.16, 0.2, 0.16, 24), brass, [x, y + 0.36, z], still);
	const glow = materials.glow(light, 1.25);
	const globe = room.decor(new SphereGeometry(0.4, 28, 20), glow, [x, y, z], still);

	const beam = new SpotLight(light, 21, 22, 1.2, 0.8, 0.9);
	beam.position.set(x, y - 0.3, z);
	beam.target.position.set(x + 0.4, 0, z - 1.8);
	beam.castShadow = true;
	beam.shadow.bias = -0.0004;
	beam.shadow.normalBias = 0.02;
	beam.shadow.camera.near = 0.6;
	room.scene.add(beam.target);
	room.shadowLight = beam;
	const power = room.lamp({ lights: [beam], glows: [glow] });

	return {
		label: "house.bathroom.objects.lamp",
		touch: [globe, base],
		onTap: () => room.tapLamp(power),
		api: { isOn: () => power.on },
	};
});
