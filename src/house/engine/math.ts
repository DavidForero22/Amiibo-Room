import { MathUtils, Vector3 } from "three";

export const { clamp, lerp, smoothstep } = MathUtils;

/** A point or size written as plain numbers, as room files do. */
export type Triple = readonly [x: number, y: number, z: number];

export const UP = new Vector3(0, 1, 0);

export const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

export const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

export const randomPick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Moves `value` towards `goal` at the same pace whatever the frame rate. */
export const approach = (value: number, goal: number, speed: number, dt: number) =>
	value + (goal - value) * (1 - Math.exp(-speed * dt));

export type Easing = (t: number) => number;

export const linear: Easing = (t) => t;
export const easeInOut: Easing = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeInOutSoft: Easing = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const easeOut: Easing = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
export const easeOutBack: Easing = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
