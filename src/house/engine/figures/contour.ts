type Point = [x: number, y: number];

const SMOOTHING_PASSES = 5;

/** Follows the edge of the biggest shape in a mask and returns it smoothed, with few points. */
export const traceContour = (mask: Uint8Array, width: number, height: number): Point[] => {
	const loop = biggestLoop(mask, width, height);
	const bottom = Math.max(...loop.map(([, y]) => y));
	return simplify(smooth(loop, bottom));
};

const biggestLoop = (mask: Uint8Array, width: number, height: number): Point[] => {
	const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && mask[y * width + x] === 1;
	const key = ([x, y]: Point) => y * (width + 1) + x;

	// Every side between a filled and an empty cell, as "from this corner to that one"
	const edges = new Map<number, Point[]>();
	const addEdge = (from: Point, to: Point) => {
		const known = edges.get(key(from));
		if (known) known.push(to);
		else edges.set(key(from), [to]);
	};
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (!filled(x, y)) continue;
			if (!filled(x, y - 1)) addEdge([x, y], [x + 1, y]);
			if (!filled(x + 1, y)) addEdge([x + 1, y], [x + 1, y + 1]);
			if (!filled(x, y + 1)) addEdge([x + 1, y + 1], [x, y + 1]);
			if (!filled(x - 1, y)) addEdge([x, y + 1], [x, y]);
		}
	}

	let best: Point[] = [];
	let bestArea = 0;
	while (edges.size) {
		const start = edges.keys().next().value!;
		const loop: Point[] = [];
		let corner = start;
		do {
			const options = edges.get(corner);
			if (!options) break;
			const next = options.pop()!;
			if (!options.length) edges.delete(corner);
			loop.push(next);
			corner = key(next);
		} while (corner !== start);

		const area = Math.abs(loop.reduce((sum, [x, y], i) => {
			const [nextX, nextY] = loop[(i + 1) % loop.length];
			return sum + x * nextY - nextX * y;
		}, 0));
		if (area > bestArea) {
			bestArea = area;
			best = loop;
		}
	}
	return best;
};

/** Rounds the pixel steps. The bottom stays flat so the figure stands straight. */
const smooth = (points: Point[], bottom: number): Point[] => {
	let current = points;
	for (let pass = 0; pass < SMOOTHING_PASSES; pass++) {
		current = current.map((point, i) => {
			if (point[1] >= bottom) return point;
			const before = current[(i - 1 + current.length) % current.length];
			const after = current[(i + 1) % current.length];
			return [(before[0] + 2 * point[0] + after[0]) / 4, (before[1] + 2 * point[1] + after[1]) / 4];
		});
	}
	return current;
};

/** Drops the points that a straight line explains just as well. */
const simplify = (points: Point[]): Point[] => {
	const kept = [points[0]];
	for (let i = 1; i < points.length - 1; i++) {
		const last = kept[kept.length - 1];
		const point = points[i];
		const ahead = points[Math.min(i + 2, points.length - 1)];
		const bend = Math.abs(
			(point[0] - last[0]) * (ahead[1] - last[1]) - (point[1] - last[1]) * (ahead[0] - last[0])
		);
		const length = Math.hypot(point[0] - last[0], point[1] - last[1]);
		if ((length > 1.6 && bend > 0.35) || length > 6) kept.push(point);
	}
	return kept;
};
