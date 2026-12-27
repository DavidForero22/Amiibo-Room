/** Each body drawn once, point by point, as a lit sphere with its rings. */
import type { BodyId } from "./bodies";
import { noise, smooth, type Color, type Vector } from "./noise";
import { prepareSprite, spriteOf, type Painting } from "./sprites";
import * as surfaces from "./surfaces";

/** A band of a ring: from and to, in radii of the planet, how much it covers and its color. */
type RingBand = readonly [from: number, to: number, opacity: number, color: Color];

interface Look {
	/** Radius in pixels it is painted with. */
	detail: number;
	/** How the axis turns on the sky and how its north leans towards us, in radians. */
	roll?: number;
	tip?: number;
	/** Longitude in the middle, in degrees. */
	facing?: number;
	/** Height compared to width: the giants are flattened. */
	flat?: number;
	/** To the sun: right, up and towards us. */
	light?: Vector;
	/** The higher, the darker towards the edge of the night. */
	falloff?: number;
	rings?: readonly RingBand[];
}

const FRONT: Vector = [-0.45, 0.4, 0.8];
/** Mercury and Venus are seen lit from the side, with their phase. */
const SIDE: Vector = [-0.9, 0.18, 0.4];

const LOOKS: Record<BodyId, Look> = {
	moon: { detail: 230, light: [-0.55, 0.3, 0.78], falloff: 0.55 },
	mercury: { detail: 96, light: SIDE, falloff: 0.7 },
	venus: { detail: 128, light: SIDE, falloff: 0.85 },
	mars: { detail: 128, facing: 52, tip: 0.3, roll: 0.15, falloff: 0.65 },
	jupiter: { detail: 180, flat: 0.935, roll: -0.05, falloff: 0.5 },
	saturn: {
		detail: 150, flat: 0.9, roll: 0.33, tip: 0.38, falloff: 0.5,
		rings: [
			[1.24, 1.52, 0.24, [150, 130, 108]], [1.53, 1.66, 0.82, [204, 178, 136]], [1.66, 1.95, 0.96, [240, 222, 180]],
			[2.02, 2.2, 0.76, [212, 193, 156]], [2.215, 2.27, 0.7, [196, 180, 148]],
		],
	},
	uranus: {
		detail: 112, roll: 1.45, tip: 0.6, falloff: 0.6,
		rings: [[1.62, 1.66, 0.1, [150, 168, 178]], [1.84, 1.88, 0.09, [150, 168, 178]], [1.97, 2.03, 0.3, [188, 204, 214]]],
	},
	neptune: { detail: 112, roll: -0.45, tip: -0.25, falloff: 0.7 },
};

const unit = ([x, y, z]: Vector): Vector => {
	const length = Math.hypot(x, y, z);
	return [x / length, y / length, z / length];
};

/** Turns a direction of the sky into one of the body. */
const intoBody = ({ roll = 0, tip = 0, facing = 0 }: Look) => {
	const [cr, sr, ct, st] = [Math.cos(roll), Math.sin(roll), Math.cos(tip), Math.sin(tip)];
	const [cf, sf] = [Math.cos((facing * Math.PI) / 180), Math.sin((facing * Math.PI) / 180)];
	return ([x, y, z]: Vector): Vector => {
		const [a, b] = [x * cr + y * sr, -x * sr + y * cr];
		const [up, near] = [b * ct + z * st, -b * st + z * ct];
		return [a * cf + near * sf, up, -a * sf + near * cf];
	};
};

/** How much a ring covers at some distance from the center, and its color. */
const ringAt = (bands: readonly RingBand[], radius: number, soft: number) => {
	for (const [from, to, opacity, color] of bands) {
		const covered = smooth(from - soft, from + soft, radius) * smooth(to + soft, to - soft, radius);
		if (covered <= 0) continue;
		// Thin ringlets
		const grain = noise(radius * 46, 0.5, 0.5) * 0.7 + noise(radius * 130, 3.5, 0.5) * 0.3;
		return { opacity: covered * opacity * (0.78 + 0.42 * grain), color, shine: 0.84 + 0.3 * grain };
	}
	return null;
};

function* paint(id: BodyId): Painting {
	const look = LOOKS[id];
	const { detail, flat = 1, falloff = 0.6, rings, roll = 0, tip = 0 } = look;
	const extent = rings ? rings[rings.length - 1][1] + 0.03 : 1 + 2 / detail;
	const side = Math.ceil(extent * detail * 2);
	const image = document.createElement("canvas");
	image.width = image.height = side;
	const context = image.getContext("2d")!;
	const pixels = context.createImageData(side, side);

	const light = unit(look.light ?? FRONT);
	const turn = intoBody(look);
	const sun = turn(light);
	const surface = surfaces[id];
	/** Across the rings: the axis of the planet, as seen. */
	const axis: Vector = [-Math.sin(roll) * Math.cos(tip), Math.cos(roll) * Math.cos(tip), Math.sin(tip)];
	const across = (a: Vector) => a[0] * axis[0] + a[1] * axis[1] + a[2] * axis[2];

	for (let row = 0; row < side; row++) {
		if (row % 4 === 3) yield;
		for (let column = 0; column < side; column++) {
			const x = (column + 0.5) / detail - extent;
			const y = extent - (row + 0.5) / detail;
			let [red, green, blue, alpha] = [0, 0, 0, 0];
			let depth = -Infinity;

			const tall = y / flat;
			const out = Math.hypot(x, tall);
			const cover = Math.min(1, Math.max(0, (1 - out) * detail + 0.5));
			if (cover > 0) {
				const shrink = Math.max(1, out);
				const at: Vector = [x / shrink, tall / shrink, Math.sqrt(Math.max(0, 1 - (out / shrink) ** 2))];
				const point = turn(at);
				const latitude = (Math.asin(Math.max(-1, Math.min(1, point[1]))) * 180) / Math.PI;
				const color = surface(point, latitude, (Math.atan2(point[0], point[2]) * 180) / Math.PI, sun);
				const facing = at[0] * light[0] + at[1] * light[1] + at[2] * light[2];
				let lit = 0.05 + 1.08 * Math.max(0, facing) ** falloff * smooth(-0.04, 0.16, facing);
				if (rings) {
					// The shadow of the rings on the planet
					const travel = -across(at) / across(light);
					if (travel > 0) {
						const far = Math.hypot(at[0] + light[0] * travel, at[1] + light[1] * travel, at[2] + light[2] * travel);
						lit *= 1 - 0.62 * (ringAt(rings, far, 0.02)?.opacity ?? 0);
					}
				}
				// The edge of the disc goes dim, as through air
				lit *= 0.72 + 0.28 * Math.sqrt(at[2]);
				[red, green, blue, alpha] = [color[0] * lit, color[1] * lit, color[2] * lit, cover];
				depth = at[2] * cover;
			}

			if (rings) {
				const z = -(x * axis[0] + y * axis[1]) / axis[2];
				const far = Math.hypot(x, y, z);
				const ring = ringAt(rings, far, 1 / detail);
				if (ring) {
					const towards = x * light[0] + y * light[1] + z * light[2];
					const isShaded = towards < 0 && towards ** 2 - far ** 2 + 1 > 0;
					const shine = ring.shine * (isShaded ? 0.16 : 1);
					const [front, back] = z >= depth ? [ring.opacity, alpha * (1 - ring.opacity)] : [ring.opacity * (1 - alpha), alpha];
					const total = front + back;
					if (total > 0) {
						red = (ring.color[0] * shine * front + red * back) / total;
						green = (ring.color[1] * shine * front + green * back) / total;
						blue = (ring.color[2] * shine * front + blue * back) / total;
					}
					alpha = total;
				}
			}

			const i = (row * side + column) * 4;
			pixels.data[i] = red;
			pixels.data[i + 1] = green;
			pixels.data[i + 2] = blue;
			pixels.data[i + 3] = alpha * 255;
		}
	}
	context.putImageData(pixels, 0, 0);
	return { image, extent };
}

/** Asks for bodies to be painted ahead of time. */
export const prepareGlobes = (ids: readonly BodyId[]) => {
	for (const id of ids) prepareSprite(id, () => paint(id));
};

/** The body once it is painted. */
export const globeOf = (id: BodyId) => spriteOf(id, () => paint(id));
