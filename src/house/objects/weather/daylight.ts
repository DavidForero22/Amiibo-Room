import { Color, type Light } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import { clamp, lerp } from "../../engine/math";
import { weather } from "./weather";

/** The sunlight there is on a clear day, to compare. */
const FULL_SUN = 3.4;

/**
 * Makes a light that comes from outside follow the sky. What is written in it is
 * the night; `day` is its strength at noon. `opening` says how much gets in, from 0 to 1.
 */
export const followDaylight = (room: LiveRoom, light: Light, day: number, opening = () => 1) => {
	const outside = room.get(weather);
	const night = { color: light.color.clone(), intensity: light.intensity };
	const color = new Color();
	const update = () => {
		const { mood, flash } = outside;
		const sun = clamp(mood.sunlight / FULL_SUN, 0, 1);
		const strength = lerp(0.5, 1, sun) * (1 - mood.storm * 0.5) + flash * 0.4;
		color.copy(mood.above).lerp(mood.sun, sun);
		light.color.copy(night.color).lerp(color, 1 - mood.night);
		light.intensity = lerp(night.intensity * (1 + flash), day * strength, 1 - mood.night) * opening();
	};
	update();
	room.onFrame(update);
	return light;
};
