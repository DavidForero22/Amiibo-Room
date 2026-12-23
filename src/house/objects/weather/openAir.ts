import { Fog, HemisphereLight, PointLight, SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp, vec } from "../../engine/math";
import { isDark, type Sky } from "../../engine/sky";
import { weather } from "./weather";

const CITY_GLOW = 16;
/** The sun is this far, so that its light reaches everything. */
const SUN_DISTANCE = 150;
const SUN_ANGLE = 0.75;
/** Only what is around the middle casts shadows. */
const SHADOW_RADIUS = 17;

/** The light of a room without a ceiling: the sun, the clouds, the mist, and the glow of the city, which comes from `at`. */
export const openAir = defineObject((room, at) => {
	const outside = room.get(weather);
	const { mood } = outside;

	const fog = (room.scene.fog = new Fog(0, 30, 78));
	const around = room.ambientLight(new HemisphereLight());
	const front = room.ambientLight(new PointLight(0xffc48a, 0, 22, 1.4));
	front.position.copy(at);

	// No loss with distance, as the real one
	const sun = room.ambientLight(new SpotLight(0xffffff, 0, 0, SUN_ANGLE, 0, 0));
	sun.shadow.focus = Math.atan(SHADOW_RADIUS / SUN_DISTANCE) / SUN_ANGLE;
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.05;
	sun.shadow.camera.near = SUN_DISTANCE - 45;
	sun.shadow.camera.far = SUN_DISTANCE + 45;
	sun.target.position.set(0, 2, 0);
	room.scene.add(sun.target);

	let shown: Sky | undefined;
	const followSky = () => {
		shown = room.sky;
		// Always from the side one looks from, or everything would be in shadow
		const up = Math.max(0.24, Math.sin((shown.sunHeight * Math.PI) / 180));
		const towards = vec(shown.sunSide * 0.85, up, 0.75).normalize();
		sun.position.copy(sun.target.position).addScaledVector(towards, SUN_DISTANCE);
		room.moveShadows();
	};
	followSky();

	return {
		onFrame: () => {
			if (shown !== room.sky) followSky();
			fog.color.copy(mood.fog);
			fog.near = lerp(30, 10, mood.mist);
			fog.far = lerp(lerp(120, 78, mood.night), 62, mood.mist);
			around.color.copy(mood.above);
			around.groundColor.copy(mood.below);
			around.intensity = mood.ambient + outside.flash * 1.6;
			front.intensity = CITY_GLOW * mood.night;
			sun.color.copy(mood.sun);
			sun.intensity = mood.sunlight;
			room.scene.environmentIntensity = room.look.reflections * lerp(1.3, 1, mood.night);
			// Only one light can cast shadows: by day the sun, then the lamp of the room
			if (!isDark(room.sky)) room.castShadowsFrom(sun);
		},
	};
});
