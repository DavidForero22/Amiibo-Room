import { Color } from "three";
import { approach, clamp, lerp } from "../../engine/math";
import type { Sky } from "../../engine/sky";

/** The light out here at one moment. Everything in the street takes it from here. */
interface Light {
	zenith: Color;
	horizon: Color;
	clouds: Color;
	/** Buildings far away, with the sky in between. */
	city: Color;
	fog: Color;
	above: Color;
	below: Color;
	ambient: number;
	sun: Color;
	sunlight: number;
	/** How much the city and the lamps are the ones giving light. */
	night: number;
}

/** The same, once the weather is added. */
export interface Mood extends Light {
	cover: number;
	mist: number;
	rain: number;
	snow: number;
	storm: number;
}

const light = (
	[zenith, horizon, clouds, city, fog, above, below, sun]: readonly number[],
	[ambient, sunlight, night]: readonly number[]
): Light => ({
	zenith: new Color(zenith), horizon: new Color(horizon), clouds: new Color(clouds), city: new Color(city),
	fog: new Color(fog), above: new Color(above), below: new Color(below), sun: new Color(sun), ambient, sunlight, night,
});

/** By height of the sun, in degrees. Between two of them it is mixed. */
const HOURS: readonly (readonly [number, Light])[] = [
	//            zenith    horizon   clouds    city      fog       above     below     sun         ambient sunlight night
	[-9, light([0x141a2c, 0x6b3a26, 0x2a2432, 0x0c0f1a, 0x1a1a28, 0x7a7fa8, 0x3a2a28, 0xff8a50], [1.1, 0, 1])],
	[-1, light([0x3a4478, 0xe8804e, 0xb8607a, 0x3a3350, 0x6a5470, 0x9a90c0, 0x5a3c38, 0xff8a50], [1.35, 0.35, 0.75])],
	[6, light([0x5f8fc8, 0xffc07a, 0xffc9a0, 0x7f7f9c, 0xc9a58e, 0xb8b4d0, 0x6e5444, 0xffa050], [1.05, 3.6, 0.1])],
	[22, light([0x3f86d0, 0xb4daf0, 0xffffff, 0x8fa9c0, 0xb8d2e2, 0xc8d6ee, 0x6f7050, 0xffebc8], [1, 3.4, 0])],
];

const GREY = { day: new Color(0x9aa5b0), night: new Color(0x23232e) };
const grey = new Color();

const COLORS = ["zenith", "horizon", "clouds", "city", "fog", "above", "below", "sun"] as const;
const AMOUNTS = ["ambient", "sunlight", "night", "cover", "mist", "rain", "snow", "storm"] as const;

/** Everything about a sky that can be seen from the street. */
export const moodOf = ({ sunHeight, weather, strength }: Sky): Mood => {
	const next = HOURS.findIndex(([height]) => sunHeight < height);
	const [b, a] = next < 0 ? [HOURS.length - 1, HOURS.length - 1] : [next, Math.max(0, next - 1)];
	const [[from, before], [to, after]] = [HOURS[a], HOURS[b]];
	const t = a === b ? 0 : (sunHeight - from) / (to - from);

	const isWet = weather === "rain" || weather === "storm";
	const cover = weather === "clear" ? strength * 0.5 : weather === "cloudy" ? strength : 0.8 + strength * 0.2;
	const mood = {
		cover,
		mist: weather === "fog" ? 0.6 + strength * 0.4 : weather === "snow" ? 0.35 : isWet ? strength * 0.3 : 0,
		rain: isWet ? strength : 0,
		snow: weather === "snow" ? strength : 0,
		storm: weather === "storm" ? strength : 0,
	} as Mood;
	for (const name of COLORS) mood[name] = before[name].clone().lerp(after[name], t);
	for (const name of ["ambient", "sunlight", "night"] as const) mood[name] = lerp(before[name], after[name], t);

	// Under the clouds colours fade, and there is hardly a shadow. At night it was already so
	const day = 1 - mood.night;
	const gloom = clamp((cover - 0.35) / 0.65, 0, 1);
	grey.copy(GREY.night).lerp(GREY.day, day).multiplyScalar(1 - mood.storm * 0.65);
	for (const name of ["zenith", "horizon", "clouds", "fog", "city"] as const) {
		mood[name].lerp(grey, gloom * day * (name === "city" ? 0.5 : 0.85));
	}
	mood.city.multiplyScalar(1 - mood.storm * day * 0.5);
	mood.above.lerp(grey, gloom * day * 0.5);
	mood.sunlight *= 1 - gloom * 0.88;
	// The light that the sun loses comes back from the clouds, except in a storm
	mood.ambient *= 1 + day * (gloom * 0.4 - mood.storm * 0.95);
	return mood;
};

/** Moves one mood towards another, so that the weather changes and does not jump. */
export const blendMood = (mood: Mood, goal: Mood, speed: number, dt: number) => {
	const step = 1 - Math.exp(-speed * dt);
	for (const name of COLORS) mood[name].lerp(goal[name], step);
	for (const name of AMOUNTS) mood[name] = approach(mood[name], goal[name], speed, dt);
};
