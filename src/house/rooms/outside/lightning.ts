import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";
import { ambience } from "./ambience";

/** Slow and faint on purpose: quick flashes can trigger seizures. */
const FLASH_SECONDS = 0.9;

/** In a storm, the clouds light up now and then, and thunder comes later. Only thunder with reduced motion. */
export const lightning = defineObject((room) => {
	const weather = room.get(ambience);
	let wait = randomBetween(3, 6);
	let lit = FLASH_SECONDS;
	return {
		onFrame: (dt) => {
			lit += dt;
			weather.flash = lit < FLASH_SECONDS && !room.tweens.reducedMotion ? Math.sin((lit / FLASH_SECONDS) * Math.PI) ** 2 * 0.8 : 0;
			if (weather.mood.storm < 0.3) return;
			wait -= dt;
			if (wait > 0) return;
			wait = randomBetween(8, 18);
			lit = 0;
			room.after(randomBetween(0.8, 2.4), () => room.sound.thunder());
		},
	};
});
