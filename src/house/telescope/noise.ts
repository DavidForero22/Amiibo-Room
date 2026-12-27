/** Random but smooth values in space, always the same ones. */
export type Vector = readonly [number, number, number];
/** Red, green and blue, from 0 to 255. */
export type Color = readonly [number, number, number];

/** 0 below `from`, 1 above `to` and a soft step between. The other way round if `from` is the greater. */
export const smooth = (from: number, to: number, value: number) => {
	const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
	return t * t * (3 - 2 * t);
};

const hash = (x: number, y: number, z: number) => {
	let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const valueAt = (x: number, y: number, z: number) => {
	const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
	const [u, v, w] = [smooth(0, 1, x - i), smooth(0, 1, y - j), smooth(0, 1, z - k)];
	const along = (b: number, c: number) => {
		const from = hash(i, b, c);
		return from + (hash(i + 1, b, c) - from) * u;
	};
	const low = along(j, k) + (along(j + 1, k) - along(j, k)) * v;
	const high = along(j, k + 1) + (along(j + 1, k + 1) - along(j, k + 1)) * v;
	return low + (high - low) * w;
};

/** Several layers, each finer and weaker. Between 0 and 1. */
const fractal = (x: number, y: number, z: number, layers: number) => {
	let [total, weight, scale] = [0, 0.5, 1];
	for (let i = 0; i < layers; i++) {
		total += weight * valueAt(x * scale, y * scale, z * scale);
		weight /= 2;
		scale *= 2.03;
	}
	return total / (1 - weight * 2);
};

export const noise = Object.assign(valueAt, { fractal });
