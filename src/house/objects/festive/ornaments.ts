import {
	BoxGeometry,
	CapsuleGeometry,
	ConeGeometry,
	CylinderGeometry,
	ExtrudeGeometry,
	IcosahedronGeometry,
	LatheGeometry,
	OctahedronGeometry,
	Path,
	PlaneGeometry,
	Shape,
	SphereGeometry,
	SplineCurve,
	TorusGeometry,
	Vector2,
	Vector3,
} from "three";
import { lerp, randomBetween, randomPick, vec, type Triple } from "../../engine/math";
import { FESTIVE, SPRING_LEAVES, WARM_BULB } from "./palette";
import type { Trimmings } from "./Trimmings";

const ball = (radius: number, detail = 12) => new SphereGeometry(radius, detail, Math.round(detail * 0.7));
const rod = (top: number, bottom: number, height: number, segments = 10) => new CylinderGeometry(top, bottom, height, segments);
const box = (width: number, height: number, depth: number) => new BoxGeometry(width, height, depth);

const outline = (draw: (shape: Shape) => void) => {
	const shape = new Shape();
	draw(shape);
	return shape;
};
const slab = (shape: Shape, depth: number, bevel = 0, curveSegments = 8) =>
	new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments });

/** A stretch between two points of the wall or of a piece of furniture. */
export interface Stretch {
	from: Vector3;
	to: Vector3;
}

/** Points along something that hangs from its two ends. */
export const swag = ({ from, to }: Stretch, sag: number, count: number) =>
	Array.from({ length: count + 1 }, (_, i) => {
		const part = i / count;
		return vec().lerpVectors(from, to, part).add(vec(0, -sag * (1 - (2 * part - 1) ** 2), 0));
	});

const lengthOf = ({ from, to }: Stretch) => from.distanceTo(to);

// ---- What hangs in a row ----

const PENNANT = slab(outline((shape) => {
	shape.moveTo(-0.24, 0);
	shape.lineTo(0.24, 0);
	shape.lineTo(0, -0.58);
}), 0.015);

export const bunting = (trim: Trimmings, stretch: Stretch, sag: number, count: number, colors: readonly number[], size = 1) => {
	const points = swag(stretch, sag, count);
	trim.tube(points, 0.02, FESTIVE.cream);
	points.slice(0, -1).forEach((point, i) => {
		const next = points[i + 1];
		const slope = Math.atan2(next.y - point.y, next.x - point.x);
		trim.add(PENNANT, colors[i % colors.length], point.clone().lerp(next, 0.5).toArray(), {
			rotation: [randomBetween(-0.12, 0.12), 0, slope * 0.8], scale: size,
		});
	});
};

export const bulbs = (trim: Trimmings, stretch: Stretch, sag: number, count: number, colors: readonly number[], radius: number) => {
	const points = swag(stretch, sag, count);
	trim.tube(points, 0.016, FESTIVE.wire);
	const bulb = ball(radius, 8);
	points.forEach(({ x, y, z }, i) => {
		const color = colors[i % colors.length];
		// Strong colours turn white if they shine too much
		trim.shine(bulb, color, isPale(color) ? 2.4 : 1.1, [x, y - radius, z], { scale: [1, 1.25, 1] });
	});
};

const isPale = (color: number) => Math.min((color >> 16) & 255, (color >> 8) & 255) > 150;

const LEAF = new OctahedronGeometry(1, 0);

/** Leaves scattered around a line, `perMetre` of them. */
export const leaves = (trim: Trimmings, path: readonly Vector3[], colors: readonly number[], perMetre: number, size: number, spread: number) => {
	path.slice(0, -1).forEach((point, i) => {
		const next = path[i + 1];
		const count = Math.max(1, Math.round(point.distanceTo(next) * perMetre));
		for (let leaf = 0; leaf < count; leaf++) {
			const spot = point.clone().lerp(next, Math.random());
			const stray = () => randomBetween(-spread, spread);
			trim.add(LEAF, randomPick(colors), [spot.x + stray(), spot.y + stray(), spot.z + stray()], {
				rotation: [randomBetween(0, 3), randomBetween(0, 3), 0],
				scale: [size * randomBetween(0.7, 1.3), size * randomBetween(0.35, 0.7), size * randomBetween(0.9, 1.6)],
			});
		}
	});
};

export const pineGarland = (trim: Trimmings, stretch: Stretch, sag: number, colors: readonly number[], light: number) => {
	leaves(trim, swag(stretch, sag, 10), colors, 40, 0.12, 0.08);
	swag(stretch, sag, Math.round(lengthOf(stretch) * 2)).forEach(({ x, y, z }, i) => {
		if (i % 3) trim.shine(ball(0.05, 8), light, 2.6, [x, y, z + 0.14]);
		else trim.add(ball(0.09, 8), FESTIVE.red, [x, y - 0.08, z + 0.13]);
	});
};

export const lantern = (trim: Trimmings, at: Triple, size: number) =>
	trim.group(at, { scale: size }, () => {
		trim.shine(ball(0.5, 24), ({ x, y, z }) => {
			// Brightest in the middle, and darker where its ribs are
			const rib = Math.abs(Math.sin(Math.atan2(z, x) * 6)) < 0.3 ? 0.45 : 1;
			const middle = (1 - Math.abs(y) * 1.7) * rib;
			return (Math.round(lerp(0x70, 0xff, middle)) << 16) | (Math.round(lerp(0x10, 0x5a, middle)) << 8) | Math.round(lerp(0x08, 0x22, middle));
		}, 1.1, [0, 0, 0], { scale: [1, 0.8, 1] });
		for (const y of [-0.4, 0.4]) trim.add(rod(0.24, 0.24, 0.1, 16), FESTIVE.gold, [0, y, 0]);
		trim.add(rod(0.012, 0.012, 0.5, 5), FESTIVE.gold, [0, 0.68, 0]);
		trim.add(rod(0.035, 0.09, 0.5), FESTIVE.mustard, [0, -0.74, 0]);
	});

/** Paper lanterns, far enough from each other to see what is behind. */
export const lanterns = (trim: Trimmings, stretch: Stretch, size: number) => {
	const { from, to } = stretch;
	trim.tube([from, vec().lerpVectors(from, to, 0.5), to], 0.018, FESTIVE.gold);
	const width = lengthOf(stretch);
	const count = Math.max(1, Math.round(width / 2.3));
	for (let i = 0; i < count; i++) {
		const part = width > 4.8 && count > 1 ? lerp(0.06, 0.94, i / (count - 1)) : (i + 0.5) / count;
		const { x, y, z } = vec().lerpVectors(from, to, part);
		lantern(trim, [x, y - 0.94 * size, z + 0.5], size);
	}
};

const heartShape = outline((shape) => {
	shape.moveTo(0, 0);
	shape.bezierCurveTo(-0.1, 0.12, -0.3, 0.2, -0.27, 0.4);
	shape.bezierCurveTo(-0.24, 0.55, -0.05, 0.55, 0, 0.4);
	shape.bezierCurveTo(0.05, 0.55, 0.24, 0.55, 0.27, 0.4);
	shape.bezierCurveTo(0.3, 0.2, 0.1, 0.12, 0, 0);
});
const HEART = slab(heartShape, 0.05, 0.03, 5);
/** For the ones too small to see its edges. */
const SMALL_HEART = slab(heartShape, 0.08, 0, 4);

export const clover = (trim: Trimmings, at: Triple, size: number, rotation: Triple = [0, 0, 0]) =>
	trim.group(at, { scale: size, rotation }, () => {
		for (let i = 0; i < 3; i++) trim.add(size < 0.6 ? SMALL_HEART : HEART, FESTIVE.clover, [0, 0, 0], { rotation: [0, 0, (i * Math.PI * 2) / 3] });
		trim.tube([vec(0, 0, 0.02), vec(0.05, -0.3, 0.02), vec(0.18, -0.62, 0.02)], 0.035, FESTIVE.clover, 8);
	});

export const clovers = (trim: Trimmings, stretch: Stretch, sag: number, size: number) => {
	const points = swag(stretch, sag, Math.max(2, Math.round(lengthOf(stretch) * 1.25)));
	trim.tube(points, 0.02, FESTIVE.gold);
	points.slice(1, -1).forEach(({ x, y, z }, i) =>
		clover(trim, [x, y - 0.4 * size, z + 0.05], size * (i % 2 ? 0.8 : 1), [0, 0, randomBetween(-0.25, 0.25)])
	);
};

/** Shell, pattern and second colour of the pattern. */
const EGGS = [
	[0xe9b7b0, 0xc8452c, 0xf3e3c8],
	[0xa9cdbd, 0x1f7a70, 0xf3e3c8],
	[0xefd08a, 0xc8452c, 0xf8efd8],
	[0xc3b2dc, 0x6d3f8c, 0xf3e3c8],
	[0xf3e3c8, 0xe8a03a, 0x1f7a70],
] as const;

/** A painted egg. `at` is where it stands; there are as many different ones as anybody asks for. */
export const egg = (trim: Trimmings, at: Triple, size: number, kind: number, rotation: Triple = [0, 0, 0.12]) => {
	const [shell, paint, other] = EGGS[kind % EGGS.length];
	// Its patterns are painted face by face. Small ones have fewer
	const [around, down] = size < 0.6 ? [12, 9] : [18, 13];
	const middle = (down - 1) / 2;
	const along = ({ x, z }: Vector3) => ((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * around;
	const column = (face: Vector3) => Math.floor(along(face));
	const row = ({ y }: Vector3) => Math.floor((Math.acos(Math.max(-1, Math.min(1, y / 0.34))) / Math.PI) * down);
	const patterns = [
		// Bands
		(face: Vector3) => (Math.abs(row(face) - middle) === 2 ? paint : row(face) === middle ? other : shell),
		// Dots
		(face: Vector3) => (row(face) % 3 === 1 && (column(face) + row(face)) % 3 === 0 ? (row(face) % 2 ? paint : other) : shell),
		// Zigzag: each square of the ball is two triangles, and only one is painted
		(face: Vector3) => ([0, 2].includes(Math.abs(row(face) - middle)) && along(face) % 1 > 0.5 ? (row(face) === middle ? other : paint) : shell),
	];
	const [x, y, z] = at;
	trim.add(new SphereGeometry(0.34, around, down), patterns[kind % patterns.length], [x, y + 0.43 * size, z], { scale: [size, 1.28 * size, size], rotation });
};

export const eggs = (trim: Trimmings, stretch: Stretch, sag: number, size: number) => {
	const points = swag(stretch, sag, Math.max(2, Math.round((lengthOf(stretch) * 0.68) / size)));
	trim.tube(points, 0.018, FESTIVE.cream);
	points.slice(1, -1).forEach(({ x, y, z }, i) => egg(trim, [x, y - 1.05 * size, z + 0.1], size, i, [0, i, randomBetween(-0.12, 0.12)]));
};

const PETAL = ball(0.1, 6);

export const daisy = (trim: Trimmings, at: Triple, size: number, color: number) =>
	trim.group(at, { scale: size }, () => {
		for (let i = 0; i < 6; i++) {
			const angle = (i * Math.PI) / 3;
			trim.add(PETAL, color, [Math.cos(angle) * 0.14, Math.sin(angle) * 0.14, 0], { scale: [1, 1, 0.4] });
		}
		trim.add(ball(0.08, 7), FESTIVE.mustard, [0, 0, 0.04]);
	});

export const flowers = (trim: Trimmings, stretch: Stretch, size: number, colors: readonly number[]) => {
	leaves(trim, [stretch.from, stretch.to], SPRING_LEAVES, 26, 0.075, 0.05);
	const count = Math.round(lengthOf(stretch) * 2.2);
	for (let i = 0; i < count; i++) {
		const { x, y, z } = vec().lerpVectors(stretch.from, stretch.to, (i + 0.5) / count);
		daisy(trim, [x, y + randomBetween(-0.04, 0.04), z + 0.1], size, colors[i % colors.length]);
	}
};

/** A red ribbon with golden tassels, along an edge. */
export const tasselRibbon = (trim: Trimmings, stretch: Stretch) => {
	const { from, to } = stretch;
	const width = lengthOf(stretch);
	const middle = vec().lerpVectors(from, to, 0.5);
	trim.add(box(width, 0.1, 0.03), FESTIVE.lacquer, middle.toArray());
	const count = Math.round(width * 2.4);
	for (let i = 0; i <= count; i++) {
		const { x, y, z } = vec().lerpVectors(from, to, i / count);
		trim.add(new ConeGeometry(0.04, 0.16, 6), FESTIVE.gold, [x, y - 0.1, z + 0.02]);
	}
};

// ---- What hangs on its own ----

export const bow = (trim: Trimmings, at: Triple, size: number, color: number) =>
	trim.group(at, { scale: size }, () => {
		for (const side of [-1, 1]) {
			trim.add(new TorusGeometry(0.17, 0.065, 7, 14), color, [side * 0.2, 0.03, 0], { scale: [1.15, 0.72, 1], rotation: [0, 0, side * 0.35] });
			trim.add(box(0.12, 0.5, 0.04), color, [side * 0.13, -0.28, 0], { rotation: [0, 0, side * 0.35] });
		}
		trim.add(ball(0.1), color, [0, 0, 0.04]);
	});

interface WreathOptions {
	radius: number;
	leaves: readonly number[];
	/** What is among the leaves. */
	fruit: readonly number[];
	ribbon: number;
}

export const wreath = (trim: Trimmings, [x, y, z]: Triple, { radius, leaves: colors, fruit, ribbon }: WreathOptions) => {
	const on = (angle: number, depth: number) => vec(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, z + depth);
	leaves(trim, Array.from({ length: 17 }, (_, i) => on((i / 16) * Math.PI * 2, 0)), colors, 55, radius * 0.25, radius * 0.2);
	for (let i = 0; i < 14; i++) trim.add(ball(radius * 0.13, 8), fruit[i % fruit.length], on((i / 14) * Math.PI * 2, radius * 0.27).toArray());
	bow(trim, [x, y - radius, z + radius * 0.34], radius * 2.1, ribbon);
};

/** A carnival mask with feathers. */
export const mask = (trim: Trimmings, at: Triple, size: number, face: number, gem: number, feathers: readonly number[]) =>
	trim.group(at, { scale: size }, () => {
		const shape = outline((line) => {
			line.moveTo(0, 0.1);
			line.bezierCurveTo(0.2, 0.38, 0.7, 0.4, 1.05, 0.5);
			line.bezierCurveTo(1, 0.05, 0.85, -0.36, 0.45, -0.34);
			line.bezierCurveTo(0.2, -0.32, 0.12, -0.12, 0, -0.1);
			line.bezierCurveTo(-0.12, -0.12, -0.2, -0.32, -0.45, -0.34);
			line.bezierCurveTo(-0.85, -0.36, -1, 0.05, -1.05, 0.5);
			line.bezierCurveTo(-0.7, 0.4, -0.2, 0.38, 0, 0.1);
		});
		for (const side of [-1, 1]) {
			const eye = new Path();
			eye.absellipse(side * 0.46, 0.03, 0.2, 0.11, 0, Math.PI * 2, false, side * 0.3);
			shape.holes.push(eye);
			trim.add(new TorusGeometry(0.2, 0.03, 6, 20), FESTIVE.gold, [side * 0.46, 0.03, 0.1], { scale: [1.1, 0.62, 1], rotation: [0, 0, side * 0.3] });
		}
		trim.add(slab(shape, 0.06, 0.03, 12), face);
		feathers.forEach((color, i) => {
			const lean = (i - (feathers.length - 1) / 2) * 0.17;
			trim.add(ball(0.13), color, [Math.sin(lean) * 0.95, 0.28 + Math.cos(lean) * 0.62, -0.05], { scale: [0.62, 3.4, 0.3], rotation: [0, 0, -lean] });
		});
		trim.add(new OctahedronGeometry(0.12), gem, [0, 0.27, 0.12]);
	});

const BAT = slab(outline((shape) => {
	shape.moveTo(0, -0.12);
	shape.quadraticCurveTo(0.16, -0.02, 0.3, -0.16);
	shape.quadraticCurveTo(0.42, -0.02, 0.6, -0.1);
	shape.quadraticCurveTo(0.72, 0.12, 1, 0.22);
	shape.quadraticCurveTo(0.6, 0.4, 0.28, 0.16);
	shape.lineTo(0.12, 0.16);
	shape.lineTo(0.1, 0.32);
	shape.lineTo(0.03, 0.2);
	shape.lineTo(-0.03, 0.2);
	shape.lineTo(-0.1, 0.32);
	shape.lineTo(-0.12, 0.16);
	shape.lineTo(-0.28, 0.16);
	shape.quadraticCurveTo(-0.6, 0.4, -1, 0.22);
	shape.quadraticCurveTo(-0.72, 0.12, -0.6, -0.1);
	shape.quadraticCurveTo(-0.42, -0.02, -0.3, -0.16);
	shape.quadraticCurveTo(-0.16, -0.02, 0, -0.12);
}), 0.04, 0.01, 5);

export const bat = (trim: Trimmings, at: Triple, size: number, tilt = 0) =>
	trim.add(BAT, FESTIVE.ink, at, { scale: size, rotation: [0, 0, tilt] });

/** A cobweb in an upper corner: `side` is where the wall is. */
export const web = (trim: Trimmings, at: Triple, size: number, side: -1 | 1) => {
	const threads = 5;
	const angle = (i: number) => (-Math.PI / 2) * (i / (threads - 1));
	const on = (turn: number, reach: number) => vec(-side * Math.cos(turn) * reach, Math.sin(turn) * reach, 0);
	trim.group(at, { scale: size }, () => {
		for (let i = 0; i < threads; i++) trim.tube([vec(), on(angle(i), 0.85), on(angle(i), 1.7)], 0.011, 0xb9b3c6, 2);
		for (let ring = 1; ring < 6; ring++) {
			for (let i = 0; i < threads - 1; i++) {
				const reach = ring * 0.3;
				trim.tube([on(angle(i), reach), on(angle(i + 0.5), reach * 0.86), on(angle(i + 1), reach)], 0.009, 0xb9b3c6, 5);
			}
		}
	});
};

/** A sheet with eyes. Its hem waves. */
export const ghost = (trim: Trimmings, at: Triple, size: number, turn = 0) =>
	trim.group(at, { scale: size, rotation: [0, turn, 0.06] }, () => {
		const profile = [[0, 1.5], [0.3, 1.42], [0.46, 1.15], [0.5, 0.8], [0.56, 0.4], [0.66, 0]].map(([x, y]) => new Vector2(x, y));
		const sheet = new LatheGeometry(new SplineCurve(profile.reverse()).getPoints(14), 42);
		const { position } = sheet.attributes;
		const point = vec();
		for (let i = 0; i < position.count; i++) {
			point.fromBufferAttribute(position, i);
			const wave = Math.cos(Math.atan2(point.z, point.x) * 7);
			const folds = 1 + 0.13 * Math.max(0, 1 - point.y) * wave;
			position.setXYZ(i, point.x * folds, point.y + (point.y < 0.1 ? 0.1 * wave : 0), point.z * folds);
		}
		sheet.computeVertexNormals();
		trim.add(sheet, FESTIVE.ghost);
		for (const x of [-0.16, 0.16]) trim.add(ball(0.075), FESTIVE.ink, [x, 1.12, 0.43], { scale: [0.85, 1.3, 0.5] });
		trim.add(ball(0.08), FESTIVE.ink, [0, 0.9, 0.47], { scale: [0.8, 1.1, 0.5] });
	});

export const sock = (trim: Trimmings, at: Triple, color: number) =>
	trim.group(at, { scale: 0.8 }, () => {
		trim.add(new CapsuleGeometry(0.15, 0.5, 5, 12), color, [0, -0.42, 0], { scale: [1, 1, 0.6] });
		trim.add(new CapsuleGeometry(0.14, 0.22, 5, 12), color, [0.13, -0.76, 0], { rotation: [0, 0, 1.45], scale: [1, 1, 0.65] });
		trim.add(rod(0.19, 0.19, 0.17, 16), FESTIVE.snow, [0, -0.08, 0], { scale: [1, 1, 0.7] });
	});

// ---- For the garden ----

export const tree = (trim: Trimmings, at: Triple, size: number) =>
	trim.group(at, { scale: size }, () => {
		trim.add(rod(0.16, 0.2, 0.6), FESTIVE.wood, [0, 0.25, 0]);
		trim.add(rod(0.42, 0.34, 0.42, 20), FESTIVE.red, [0, 0.2, 0]);
		[[1.25, 1.5, 0.95], [1, 1.3, 1.75], [0.74, 1.1, 2.5], [0.46, 0.9, 3.15]].forEach(([radius, height, y], layer) => {
			const cone = new ConeGeometry(radius, height, 33, 3);
			const { position } = cone.attributes;
			for (let i = 0; i < position.count; i++) {
				const [x, z] = [position.getX(i), position.getZ(i)];
				const folds = 1 + 0.09 * Math.cos(Math.atan2(z, x) * 11 + layer);
				position.setXYZ(i, x * folds, position.getY(i), z * folds);
			}
			cone.computeVertexNormals();
			trim.add(cone, layer % 2 ? 0x2d6a4b : FESTIVE.pine, [0, y, 0]);
			const count = Math.round(radius * 15);
			for (let i = 0; i < count; i++) {
				const angle = (i / count) * Math.PI * 2 + layer;
				const rim = y - height / 2 + 0.08;
				if (i % 2) trim.shine(ball(0.05, 8), WARM_BULB, 2.6, [Math.cos(angle) * radius * 0.97, rim + 0.06, Math.sin(angle) * radius * 0.97]);
				else trim.add(ball(0.095, 10), [FESTIVE.red, FESTIVE.mustard, FESTIVE.cream][(i / 2 + layer) % 3], [Math.cos(angle) * radius * 0.9, rim - 0.02, Math.sin(angle) * radius * 0.9]);
			}
		});
		const star = outline((shape) => {
			for (let i = 0; i < 10; i++) {
				const reach = i % 2 ? 0.12 : 0.29;
				const angle = Math.PI / 2 + (i * Math.PI) / 5;
				const [x, y] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
				if (i) shape.lineTo(x, y);
				else shape.moveTo(x, y);
			}
		});
		trim.shine(slab(star, 0.06, 0.015), 0xffce6a, 1.7, [0, 3.78, -0.03]);
	});

export const gift = (trim: Trimmings, at: Triple, width: number, height: number, paper: number, ribbon: number, turn: number) =>
	trim.group(at, { rotation: [0, turn, 0] }, () => {
		trim.add(box(width, height, width), paper, [0, height / 2, 0]);
		trim.add(box(width * 0.18, height + 0.02, width + 0.02), ribbon, [0, height / 2, 0]);
		trim.add(box(width + 0.02, height + 0.02, width * 0.18), ribbon, [0, height / 2, 0]);
		bow(trim, [0, height + 0.1, 0], width * 0.9, ribbon);
	});

/** A little orange tree in a pot. */
export const kumquat = (trim: Trimmings, at: Triple, size: number) =>
	trim.group(at, { scale: size }, () => {
		trim.add(rod(0.42, 0.3, 0.55, 20), FESTIVE.lacquer, [0, 0.28, 0]);
		trim.add(new TorusGeometry(0.42, 0.04, 6, 24), FESTIVE.gold, [0, 0.55, 0], { rotation: [Math.PI / 2, 0, 0] });
		trim.add(rod(0.05, 0.07, 0.5, 8), FESTIVE.wood, [0, 0.75, 0]);
		for (const [x, y, z, radius] of [[0, 1.4, 0, 0.52], [0.3, 1.15, 0.15, 0.38], [-0.3, 1.18, 0.1, 0.38], [0, 1.85, 0, 0.34]]) {
			trim.add(new IcosahedronGeometry(radius, 1), 0x2f6a45, [x, y, z]);
		}
		for (let i = 0; i < 24; i++) {
			const angle = randomBetween(-1.4, 1.4);
			const y = randomBetween(0.95, 2.05);
			const reach = 0.58 - Math.abs(y - 1.4) * 0.3;
			trim.add(ball(0.085, 8), 0xf09a28, [Math.sin(angle) * reach, y, Math.cos(angle) * reach]);
		}
	});

export const hat = (trim: Trimmings, at: Triple, size: number) =>
	trim.group(at, { scale: size }, () => {
		trim.add(rod(0.78, 0.78, 0.07, 28), 0x2a7a48, [0, 0.04, 0]);
		trim.add(rod(0.52, 0.46, 0.85, 28), 0x2a7a48, [0, 0.48, 0]);
		trim.add(rod(0.475, 0.47, 0.2, 28), FESTIVE.ink, [0, 0.2, 0]);
		trim.add(box(0.3, 0.28, 0.05), FESTIVE.gold, [0, 0.2, 0.48]);
		trim.add(box(0.16, 0.14, 0.06), FESTIVE.ink, [0, 0.2, 0.49]);
	});

export const basket = (trim: Trimmings, at: Triple, size: number) =>
	trim.group(at, { scale: size }, () => {
		const weave = ({ x, y, z }: Vector3) =>
			(Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 24) + Math.floor((y + 0.275) / 0.11)) % 2 ? 0xb07a3e : 0x8a5a2a;
		trim.add(new CylinderGeometry(0.62, 0.48, 0.55, 24, 5, true), weave, [0, 0.28, 0]);
		trim.add(rod(0.58, 0.58, 0.02, 24), 0x5a3a1c, [0, 0.4, 0]);
		trim.add(new TorusGeometry(0.62, 0.05, 6, 28), 0xc08a4a, [0, 0.55, 0], { rotation: [Math.PI / 2, 0, 0] });
		trim.add(new TorusGeometry(0.6, 0.045, 6, 24, Math.PI), 0xc08a4a, [0, 0.55, 0]);
		bow(trim, [0, 1.18, 0.05], 0.8, 0xe08a90);
		[[-0.25, 0.1], [0.2, 0.2], [0.02, -0.15], [0.32, -0.12], [-0.05, 0.32]].forEach(([x, z], i) => egg(trim, [x, 0.35, z], 0.72, i));
	});

export const tulip = (trim: Trimmings, at: Triple, size: number, color: number) =>
	trim.group(at, { scale: size, rotation: [randomBetween(-0.1, 0.1), randomBetween(0, 6), randomBetween(-0.12, 0.12)] }, () => {
		trim.add(rod(0.02, 0.025, 0.6, 5), SPRING_LEAVES[0], [0, 0.3, 0]);
		trim.add(new ConeGeometry(0.07, 0.45, 5), SPRING_LEAVES[1], [0.09, 0.2, 0], { rotation: [0, 0, -0.35], scale: [1, 1, 0.35] });
		for (let i = 0; i < 4; i++) {
			const angle = (i * Math.PI) / 2;
			trim.add(ball(0.09, 7), color, [Math.cos(angle) * 0.06, 0.68, Math.sin(angle) * 0.06], { scale: [0.8, 1.6, 0.8] });
		}
	});

const PIXEL_HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];

/** Here lies a heart from an old game. */
export const tombstone = (trim: Trimmings, at: Triple, size: number, turn: number) =>
	trim.group(at, { scale: size, rotation: [0, turn, turn * 0.4] }, () => {
		trim.add(slab(outline((shape) => {
			shape.moveTo(-0.45, 0);
			shape.lineTo(-0.45, 0.8);
			shape.absarc(0, 0.8, 0.45, Math.PI, 0, true);
			shape.lineTo(0.45, 0);
		}), 0.16, 0.03), 0x6d6a7c);
		PIXEL_HEART.forEach((line, down) => [...line].forEach((pixel, across) => {
			if (pixel === "#") trim.add(box(0.082, 0.082, 0.03), 0x34313f, [(across - 3) * 0.08, 0.98 - down * 0.08, 0.2]);
		}));
	});

/** Somebody is looking from the hedge. */
export const eyes = (trim: Trimmings, [x, y, z]: Triple) => {
	for (const side of [-0.11, 0.11]) trim.shine(ball(0.07, 10), 0xf0e050, 1.6, [x + side, y, z], { scale: [0.8, 1.2, 0.5] });
};

/** A dark shape behind a window. */
export const silhouette = (trim: Trimmings, [x, y, z]: Triple, who: "cat" | "witch") => {
	const shape = outline((line) => {
		if (who === "witch") {
			line.moveTo(-0.45, -0.7);
			for (const [across, up] of [
				[-0.38, -0.1], [-0.2, 0.06], [-0.42, 0.1], [-0.12, 0.18], [0.08, 0.78], [0.16, 0.18], [0.44, 0.1], [0.2, 0.06], [0.38, -0.1], [0.45, -0.7],
			]) line.lineTo(across, up);
			return;
		}
		line.moveTo(-0.34, -0.7);
		line.bezierCurveTo(-0.5, -0.2, -0.25, 0, -0.2, 0.1);
		line.lineTo(-0.26, 0.46);
		line.lineTo(-0.1, 0.32);
		line.lineTo(0.08, 0.32);
		line.lineTo(0.22, 0.46);
		line.lineTo(0.18, 0.08);
		line.bezierCurveTo(0.3, -0.1, 0.42, -0.3, 0.34, -0.7);
	});
	trim.add(slab(shape, 0.02), 0x0d0812, [x, y, z], { scale: 1.15 });
	if (who === "cat") trim.tube([vec(x + 0.35, y - 0.7, z), vec(x + 0.75, y - 0.55, z), vec(x + 0.7, y - 0.1, z), vec(x + 0.85, y + 0.1, z)], 0.05, 0x0d0812);
};

export const balloon = (trim: Trimmings, [x, y, z]: Triple, size: number, color: number, tiedTo: Triple) => {
	trim.add(ball(0.45, 20), color, [x, y, z], { scale: [size, 1.18 * size, size] });
	trim.add(new ConeGeometry(0.07 * size, 0.12 * size, 8), color, [x, y - 0.56 * size, z]);
	const knot = vec(x, y - 0.6 * size, z);
	const end = vec(...tiedTo);
	trim.tube([knot, knot.clone().lerp(end, 0.5).add(vec(0.12, 0, 0)), end], 0.01, FESTIVE.cream, 10);
};

/** A paper ribbon that falls in curls. */
export const streamer = (trim: Trimmings, [x, y, z]: Triple, length: number, color: number) => {
	const turns = length * 1.6;
	const paper = new PlaneGeometry(1, 0.1, 90, 1);
	const { position } = paper.attributes;
	for (let i = 0; i < position.count; i++) {
		const part = position.getX(i) + 0.5;
		const angle = part * turns * Math.PI * 2 * 0.52;
		position.setXYZ(i, Math.cos(angle) * 0.13, position.getY(i) - part * length, Math.sin(angle) * 0.13);
	}
	paper.computeVertexNormals();
	trim.add(paper, color, [x, y, z]);
	// Its other side, which would not be seen
	const back = paper.clone();
	const { index } = back;
	for (let i = 0; i < index!.count; i += 3) {
		const first = index!.getX(i);
		index!.setX(i, index!.getX(i + 1));
		index!.setX(i + 1, first);
	}
	back.computeVertexNormals();
	trim.add(back, color, [x, y, z]);
};
