/** Pictures that take a while to paint. They are painted a few rows at a time, not to stop the sky meanwhile, and kept. */
export interface Sprite {
	image: HTMLCanvasElement;
	/** Half the side of the image, in radii of what it shows. */
	extent: number;
}

/** Yields now and then while it paints. */
export type Painting = Generator<void, Sprite>;

/** Milliseconds of painting before letting the page breathe. */
const SLICE = 8;

const painted = new Map<string, Sprite>();
/** Waiting to be painted, the first one in the works. */
const queue: { key: string; work: Painting }[] = [];

const carryOn = () => {
	const [{ key, work }] = queue;
	const until = performance.now() + SLICE;
	let step = work.next();
	while (!step.done && performance.now() < until) step = work.next();
	if (step.done) {
		painted.set(key, step.value);
		queue.shift();
	}
	if (queue.length) setTimeout(carryOn);
};

/** Asks for a picture to be painted, after those already waiting. */
export const prepareSprite = (key: string, paint: () => Painting) => {
	if (painted.has(key) || queue.some((item) => item.key === key)) return;
	queue.push({ key, work: paint() });
	if (queue.length === 1) setTimeout(carryOn);
};

/** The picture once it is painted. If it is not yet, it goes next. */
export const spriteOf = (key: string, paint: () => Painting) => {
	const sprite = painted.get(key);
	if (sprite) return sprite;
	prepareSprite(key, paint);
	const place = queue.findIndex((item) => item.key === key);
	if (place > 1) queue.splice(1, 0, ...queue.splice(place, 1));
	return null;
};

/** Color of a point, in radii from the middle, up being positive. With no fourth number it is light, which adds to the sky. */
export type Shade = (x: number, y: number) => readonly [number, number, number, number?];

/** Paints an image point by point. */
export function* paintPoints(detail: number, extent: number, shade: Shade): Painting {
	const side = Math.ceil(extent * detail * 2);
	const image = document.createElement("canvas");
	image.width = image.height = side;
	const context = image.getContext("2d")!;
	const pixels = context.createImageData(side, side);
	for (let row = 0; row < side; row++) {
		if (row % 4 === 3) yield;
		for (let column = 0; column < side; column++) {
			const [r, g, b, solid] = shade((column + 0.5) / detail - extent, extent - (row + 0.5) / detail);
			// Light covers as much as it shines
			const alpha = solid ?? Math.min(1, Math.max(r, g, b) / 255);
			if (alpha <= 0) continue;
			const by = solid === undefined ? 1 / alpha : 1;
			const i = (row * side + column) * 4;
			pixels.data[i] = r * by;
			pixels.data[i + 1] = g * by;
			pixels.data[i + 2] = b * by;
			pixels.data[i + 3] = alpha * 255;
		}
	}
	context.putImageData(pixels, 0, 0);
	return { image, extent };
}
