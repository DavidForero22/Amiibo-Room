import { Fog, HemisphereLight, PointLight, SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp, vec } from "../../engine/math";
import { isDark, type Sky } from "../../engine/sky";
import { blendMood, moodOf, type Mood } from "./mood";

const BLEND_SPEED = 1.1;
const CITY_GLOW = 16;
/** The sun is this far, so that its light reaches the whole street. */
const SUN_DISTANCE = 150;
const SUN_ANGLE = 0.75;
/** Only what is around the garden casts shadows. */
const SHADOW_RADIUS = 17;

export interface Ambience {
	/** The light there is now. It changes by itself: read it on every frame. */
	mood: Mood;
	/** From 0 to 1, set by the lightning. */
	flash: number;
}

/** Sunlight, the glow of the city on the clouds, and the mist where the street gets lost. */
export const ambience = defineObject<object, Ambience>((room) => {
	const mood = moodOf(room.sky);
	const api: Ambience = { mood, flash: 0 };

	const fog = (room.scene.fog = new Fog(0, 30, 78));
	const around = room.ambientLight(new HemisphereLight());
	const front = room.ambientLight(new PointLight(0xffc48a, 0, 22, 1.4));
	front.position.set(-4, 6, 8);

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
	let goal = mood;
	const followSky = () => {
		shown = room.sky;
		goal = moodOf(shown);
		// Always from the street side: the house looks at the sun all day
		const up = Math.max(0.24, Math.sin((shown.sunHeight * Math.PI) / 180));
		const towards = vec(shown.sunSide * 0.85, up, 0.75).normalize();
		sun.position.copy(sun.target.position).addScaledVector(towards, SUN_DISTANCE);
		room.moveShadows();
	};
	followSky();

	return {
		api,
		onFrame: (dt) => {
			if (shown !== room.sky) followSky();
			blendMood(mood, goal, BLEND_SPEED, dt);
			fog.color.copy(mood.fog);
			fog.near = lerp(30, 10, mood.mist);
			fog.far = lerp(lerp(120, 78, mood.night), 62, mood.mist);
			around.color.copy(mood.above);
			around.groundColor.copy(mood.below);
			around.intensity = mood.ambient + api.flash * 1.6;
			front.intensity = CITY_GLOW * mood.night;
			sun.color.copy(mood.sun);
			sun.intensity = mood.sunlight;
			room.scene.environmentIntensity = room.look.reflections * lerp(2.2, 1, mood.night);
			// Only one light can cast shadows: by day the sun, then the street lamp
			if (!isDark(room.sky)) room.castShadowsFrom(sun);
		},
	};
});
