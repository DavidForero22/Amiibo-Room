/** Where the finger has been, without lifting it. Both in widths of the mirror, down from its top left corner. */
export type Stroke = (readonly [x: number, y: number])[];

const POINTS = 56;
/** Two words closer than this are the same one. */
const ALIKE = 0.135;
/** How far each part may be stretched to match the other, in points. */
const SLACK = 8;

interface Box {
	left: number;
	right: number;
	top: number;
	bottom: number;
	width: number;
	height: number;
}

interface Word {
	box: Box;
	ink: number;
	/** Evenly spread along all of its strokes, from 0 to 1. */
	points: Stroke;
	/** A dot or a line are not enough. */
	isWord: boolean;
}

const boxOf = (strokes: readonly Stroke[]): Box => {
	const points = strokes.flat();
	const across = points.map(([x]) => x);
	const down = points.map(([, y]) => y);
	const [left, right, top, bottom] = [Math.min(...across), Math.max(...across), Math.min(...down), Math.max(...down)];
	return { left, right, top, bottom, width: right - left, height: bottom - top };
};

/** Strokes that go together are a word: a gap or a new line starts another. */
const wordsOf = (strokes: readonly Stroke[]) => {
	const words: Stroke[][] = [];
	for (const stroke of strokes) {
		const last = words.at(-1);
		if (last) {
			const box = boxOf([stroke]);
			const word = boxOf(last);
			const size = Math.max(word.height, box.height, 0.07);
			const middle = (box.top + box.bottom) / 2;
			const across = Math.max(0, box.left - word.right, word.left - box.right);
			const down = Math.max(0, middle - word.bottom, word.top - middle);
			if (across < size * 0.5 && down < size * 0.3) {
				last.push(stroke);
				continue;
			}
		}
		words.push([stroke]);
	}
	return words;
};

const measure = (strokes: readonly Stroke[]): Word => {
	const box = boxOf(strokes);
	const width = Math.max(box.width, box.height * 0.4);
	const height = Math.max(box.height, box.width * 0.15);
	const parts = strokes.flatMap((stroke) => stroke.slice(1).map((to, i) => {
		const from = stroke[i];
		return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) };
	}));
	const ink = parts.reduce((sum, { length }) => sum + length, 0);
	const step = ink / (POINTS - 1);
	const points: Stroke = [];
	let walked = 0;
	for (const { from, to, length } of parts) {
		while (length && points.length < POINTS && points.length * step <= walked + length) {
			const t = (points.length * step - walked) / length;
			points.push([(from[0] + (to[0] - from[0]) * t - box.left) / width, (from[1] + (to[1] - from[1]) * t - box.top) / height]);
		}
		walked += length;
	}
	while (points.length < POINTS) points.push(points.at(-1) ?? [0, 0]);
	return { box, ink, points, isWord: ink > 3 * Math.max(box.height, box.width * 0.4) && Math.max(box.width, box.height) > 0.1 };
};

const timesBigger = (a: number, b: number) => Math.max(a, b) / Math.max(1e-6, Math.min(a, b));

/** 0 if they are the same. Each part can be written a little longer or shorter, as hands do (dynamic time warping). */
const distance = (a: Word, b: Word) => {
	const [tallA, tallB] = [a, b].map(({ box }) => Math.max(box.height, 0.02));
	if (timesBigger(a.box.width / tallA, b.box.width / tallB) > 1.8 || timesBigger(a.ink / tallA, b.ink / tallB) > 1.6) return Infinity;
	let row = new Float64Array(POINTS + 1).fill(Infinity);
	row[0] = 0;
	for (let i = 1; i <= POINTS; i++) {
		const next = new Float64Array(POINTS + 1).fill(Infinity);
		for (let j = Math.max(1, i - SLACK); j <= Math.min(POINTS, i + SLACK); j++) {
			const [p, q] = [a.points[i - 1], b.points[j - 1]];
			next[j] = Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.min(row[j - 1], row[j] + 0.02, next[j - 1] + 0.02);
		}
		row = next;
	}
	return row[POINTS] / POINTS;
};

/** How many times the last thing written is there. It is compared by its shape, so any alphabet will do. */
export const timesWritten = (strokes: readonly Stroke[]) => {
	const words = wordsOf(strokes);
	let most = 0;
	// A name with a surname, or letters far apart, are several words
	for (const size of [1, 2, 3]) {
		if (words.length < size) break;
		const wordAt = (i: number) => measure(words.slice(i, i + size).flat());
		const last = wordAt(words.length - size);
		if (!last.isWord) continue;
		let times = 1;
		let i = words.length - size * 2;
		while (i >= 0) {
			const isSame = distance(last, wordAt(i)) < ALIKE;
			if (isSame) times++;
			i -= isSame ? size : 1;
		}
		most = Math.max(most, times);
	}
	return most;
};

const LETTERS: Record<string, readonly string[]> = {
	B: ["0,1 0,0 .7,.1 .7,.42 0,.5 .85,.62 .8,.92 0,1"],
	O: [".6,0 .15,.2 0,.55 .2,.9 .55,1 .9,.8 1,.45 .85,.12 .55,0"],
};

/** What the finger does to write "BOO". For those who cannot draw with a pointer. */
export const writeBoo = (left: number, top: number, height: number): Stroke[] =>
	[..."BOO"].flatMap((letter, i) => LETTERS[letter].map((line) => {
		const corners = line.split(" ").map((corner) => corner.split(",").map(Number));
		return corners.map(([x, y]) => [left + (i * 0.84 + x * 0.62) * height, top + y * height] as const);
	}));
