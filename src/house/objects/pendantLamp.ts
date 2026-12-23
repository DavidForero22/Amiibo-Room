import { CylinderGeometry, DoubleSide, MeshPhysicalMaterial, SphereGeometry, SpotLight } from "three";
import { defineObject } from "../engine/defineObject";
import type { TextKey } from "../engine/text";

interface PendantOptions {
	shade: number;
	light: number;
	/** For dim or bright rooms. */
	strength?: number;
	label: TextKey;
}

/** Lamp hanging over a table. It is the room's only light with shadows. */
export const pendantLamp = defineObject<PendantOptions>((room, at, { shade, light, strength = 1, label }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const { height } = room.definition.bounds;
	const enamel = new MeshPhysicalMaterial({ color: shade, side: DoubleSide, roughness: 0.35, clearcoat: 0.5 });
	const bell = room.decor(new CylinderGeometry(0.16, 0.8, 0.55, 44, 1, true), enamel, [x, y, z], { castShadow: false });
	const cap = room.decor(materials.cylinder(0.1, 0.17, 0.16, 24), enamel, [x, y + 0.34, z], { castShadow: false });
	room.decor(materials.cylinder(0.02, 0.02, height - y - 0.4, 8), materials.matte(0x15110f), [x, (height + y + 0.4) / 2, z], {
		castShadow: false,
	});
	const glow = materials.glow(light, 4);
	const bulb = room.decor(new SphereGeometry(0.2, 24, 16), glow, [x, y - 0.12, z], { castShadow: false });

	const beam = new SpotLight(light, 42 * strength, 22, 1.12, 0.8, 0.9);
	beam.position.set(x, y - 0.1, z);
	beam.target.position.set(x - 0.9, 0, z - 1.4);
	beam.castShadow = true;
	beam.shadow.bias = -0.0004;
	beam.shadow.normalBias = 0.02;
	beam.shadow.camera.near = 0.6;
	room.scene.add(beam.target);
	room.shadowLight = beam;
	const power = room.switchable({ lights: [beam], glows: [glow] });

	return {
		label,
		touch: [bell, cap, bulb],
		onTap: () => room.tapLamp(power),
	};
});
