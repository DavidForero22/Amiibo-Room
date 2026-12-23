export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** How far `time` is between two moments, from 0 to 1. */
export const progress = (time: number, from: number, to: number) => clamp((time - from) / (to - from));

export const easeOut = (t: number) => 1 - (1 - t) ** 3;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Goes a little too far and comes back. */
export const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
