export type Point = readonly [x: number, y: number];

type Ink = "pencil" | "red";

export type Mark =
	| { kind: "stroke"; d: string; ink: Ink; width: number; isFaint?: boolean }
	| { kind: "dot"; at: Point; radius: number; fill: string }
	| { kind: "word"; at: Point };

interface Style {
	ink?: Ink;
	width?: number;
}

const FULL_TURN = Math.PI * 2;
const LOOP_POINTS = 22;
/** From one point of a star to the next, drawn without lifting the pencil. */
const STAR_STEP = FULL_TURN * 0.4;

const write = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** A hand that draws: no line is quite straight, but the same `name` always comes out the same. */
export class Pencil {
	readonly marks: Mark[] = [];
	private readonly width: number;
	private seed: number;

	constructor(name: string, width: number) {
		this.width = width;
		this.seed = [...name].reduce((seed, letter) => (seed * 31 + letter.charCodeAt(0)) % 2147483647, 7);
		this.shake(1);
		this.shake(1);
	}

	path(d: string, { ink = "pencil", width = this.width }: Style = {}, isFaint = false) {
		this.marks.push({ kind: "stroke", d, ink, width, isFaint });
	}

	line(from: Point, to: Point, style: Style = {}) {
		this.path(this.wobble(from, to), style);
	}

	/** Gone over twice, the second time more lightly. */
	firmLine(from: Point, to: Point) {
		this.line(from, to);
		this.path(this.wobble(from, to), { width: this.width * 0.6 }, true);
	}

	/** It closes a bit past where it began. */
	loop([x, y]: Point, radiusX: number, radiusY: number, style: Style = {}) {
		const start = this.shake(3);
		const count = Math.ceil(LOOP_POINTS * 1.12);
		this.path(write(Array.from({ length: count + 1 }, (_, i) => {
			const angle = start + (i / LOOP_POINTS) * FULL_TURN;
			const slip = 1 + this.shake(0.018);
			return [x + Math.cos(angle) * radiusX * slip, y + Math.sin(angle) * radiusY * slip];
		})), style);
	}

	star([x, y]: Point, radius: number) {
		const start = this.shake(0.5) - Math.PI / 2;
		this.path(write(Array.from({ length: 6 }, (_, i) => {
			const angle = start + i * STAR_STEP;
			const reach = radius * (1 + this.shake(0.12));
			return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
		})), { width: this.width * 0.8 });
	}

	dot(at: Point, radius: number, fill: string) {
		this.marks.push({ kind: "dot", at, radius, fill });
	}

	word(at: Point) {
		this.marks.push({ kind: "word", at });
	}

	private wobble([x1, y1]: Point, [x2, y2]: Point) {
		const near = (value: number, by = 2) => (value + this.shake(by)).toFixed(1);
		return `M${near(x1)} ${near(y1)}Q${near((x1 + x2) / 2, 3.2)} ${near((y1 + y2) / 2, 3.2)} ${near(x2)} ${near(y2)}`;
	}

	/** A number between -reach and reach. */
	private shake(reach: number) {
		this.seed = (this.seed * 48271) % 2147483647;
		return (this.seed / 2147483647 - 0.5) * 2 * reach;
	}
}
