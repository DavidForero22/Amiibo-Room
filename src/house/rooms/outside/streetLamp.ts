import { SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { isDark } from "../../engine/sky";

const HEIGHT = 8.2;
const ARM = 1.5;

interface StreetLampOptions {
	pole: number;
	light: number;
}

/** Street lamp over the pavement. At night, its light is the one with shadows. */
export const streetLamp = defineObject<StreetLampOptions>((room, at, { pole, light }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const metal = materials.matte(pole, { roughness: 0.5 });
	const post = room.solid(materials.cylinder(0.1, 0.14, HEIGHT, 14), metal, [x, y + HEIGHT / 2, z], { round: true });
	const foot = room.solid(materials.cylinder(0.24, 0.3, 0.7, 14), metal, [x, y + 0.35, z], { round: true });
	const arm = x - ARM / 2;
	room.decor(materials.box(ARM, 0.12, 0.12, 0.03), metal, [arm, y + HEIGHT, z]);
	const head = room.decor(materials.box(1, 0.16, 0.42, 0.05), metal, [x - ARM, y + HEIGHT, z]);
	const shine = materials.glow(light, 3.2);
	room.decor(materials.box(0.8, 0.08, 0.3, 0.03), shine, [x - ARM, y + HEIGHT - 0.1, z], { castShadow: false });

	const lamp = new SpotLight(light, 210, 32, 0.95, 0.6, 1.6);
	lamp.position.set(x - ARM, y + HEIGHT - 0.3, z + 0.4);
	lamp.target.position.set(-0.6, 0.5, 0.4);
	lamp.castShadow = true;
	lamp.shadow.bias = -0.0004;
	lamp.shadow.normalBias = 0.03;
	lamp.shadow.camera.near = 1;
	room.scene.add(lamp.target);
	room.shadowLight = lamp;
	const power = room.switchable({ lights: [lamp], glows: [shine], afterDark: true });

	return {
		label: "house.outside.objects.streetLamp",
		touch: [post, foot, head],
		onTap: () => room.tapLamp(power),
		onFrame: () => isDark(room.sky) && room.castShadowsFrom(lamp),
	};
});
