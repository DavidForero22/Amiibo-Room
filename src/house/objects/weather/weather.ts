import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";
import type { Sky } from "../../engine/sky";
import { blendMood, moodOf, type Mood } from "./mood";

const BLEND_SPEED = 1.1;
/** Slow and faint on purpose: quick flashes can trigger seizures. */
const FLASH_SECONDS = 0.9;

export interface Weather {
	/** The light there is now. It changes by itself: read it on every frame. */
	mood: Mood;
	/** Lightning, from 0 to 1. */
	flash: number;
	/** Another sky to show in place of the real one, for as long as it is here. */
	instead?: Sky;
}

/**
 * The sky over the room, for whatever shows it or is lit by it. It goes before
 * them in the room. In a storm the clouds light up now and then, and thunder
 * comes later, muffled by the walls. With reduced motion there is only thunder.
 */
export const weather = defineObject<{ isIndoors?: boolean }, Weather>((room, _at, { isIndoors }) => {
	const mood = moodOf(room.sky);
	const api: Weather = { mood, flash: 0 };
	let shown: Sky = room.sky;
	let goal = mood;
	let wait = randomBetween(3, 6);
	let lit = FLASH_SECONDS;
	return {
		api,
		onFrame: (dt) => {
			const sky = api.instead ?? room.sky;
			if (shown !== sky) {
				shown = sky;
				goal = moodOf(shown);
			}
			blendMood(mood, goal, BLEND_SPEED, dt);

			lit += dt;
			api.flash = lit < FLASH_SECONDS && !room.tweens.reducedMotion ? Math.sin((lit / FLASH_SECONDS) * Math.PI) ** 2 * 0.8 : 0;
			if (mood.storm < 0.3) return;
			wait -= dt;
			if (wait > 0) return;
			wait = randomBetween(8, 18);
			lit = 0;
			room.after(randomBetween(0.8, 2.4), () => room.sound.thunder(isIndoors ? 0.45 : 1));
		},
	};
});
