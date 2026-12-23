import { HemisphereLight, SphereGeometry, SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";

interface LightsApi {
	/** Photos only develop in the dark: puts the white one out. */
	makeDark: () => void;
	/** The white one is on. */
	isBright: () => boolean;
}

/** Red safelight, always on, and a white bulb with a cord. `at` is the white bulb. */
export const lights = defineObject<{ red: number; white: number }, LightsApi>((room, { x, y, z }, { red, white }) => {
	const { materials } = room;
	const { height } = room.definition.bounds;
	room.ambientLight(new HemisphereLight(0xb8867c, 0x3a1a18, 0.95));
	const dark = materials.matte(0x1a1414);

	const safe = room.ambientLight(new SpotLight(red, 66, 24, 1.1, 0.8, 1));
	safe.position.set(-2.2, 6.3, 4.4);
	safe.target.position.set(0.6, 0, -2.4);
	safe.castShadow = true;
	safe.shadow.bias = -0.0004;
	safe.shadow.normalBias = 0.02;
	safe.shadow.camera.near = 0.8;
	room.scene.add(safe.target);
	room.shadowLight = safe;

	const still = { castShadow: false };
	const cable = height - y;
	room.decor(materials.cylinder(0.018, 0.018, cable, 6), dark, [x, y + cable / 2, z], still);
	const socket = room.decor(materials.cylinder(0.07, 0.09, 0.2, 14), dark, [x, y + 0.2, z], still);
	const glow = materials.glow(white, 3.4);
	glow.color.set(0x8a7a74);
	const bulb = room.decor(new SphereGeometry(0.17, 20, 14), glow, [x, y, z], still);
	const cord = room.decor(materials.cylinder(0.012, 0.012, 1.1, 5), dark, [x + 0.24, y - 0.4, z], still);
	const handle = room.decor(materials.cylinder(0.05, 0.05, 0.12, 10), dark, [x + 0.24, y - 1, z], still);
	const lamp = new SpotLight(white, 24, 20, 1.3, 1, 1);
	lamp.position.set(x, y - 0.2, z + 1.2);
	lamp.target.position.set(x, 1, -2);
	room.scene.add(lamp.target);
	const power = room.lamp({ lights: [lamp], glows: [glow], on: false });
	return {
		label: "house.darkroom.objects.whiteLight",
		touch: [bulb, socket, cord, handle],
		onTap: () => room.tapLamp(power),
		api: { makeDark: () => (power.on = false), isBright: () => power.on },
	};
});
