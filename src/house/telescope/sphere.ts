import { clamp } from "../engine/math";

const DEGREE = Math.PI / 180;

/** A point of the sky seen from its center, with length 1. */
export type Direction = readonly [number, number, number];

/** Where to look, in degrees: `turn` goes around (right ascension) and `rise` up and down (declination). */
export interface Aim {
	turn: number;
	rise: number;
}

export const mod = (value: number, size: number) => ((value % size) + size) % size;

export const dot = (a: Direction, b: Direction) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const toDirection = ({ turn, rise }: Aim): Direction => {
	const across = Math.cos(rise * DEGREE);
	return [across * Math.cos(turn * DEGREE), across * Math.sin(turn * DEGREE), Math.sin(rise * DEGREE)];
};

export const toAim = ([x, y, z]: Direction): Aim => ({
	turn: mod(Math.atan2(y, x) / DEGREE, 360),
	rise: Math.asin(clamp(z, -1, 1)) / DEGREE,
});

/** In degrees. */
export const angleBetween = (a: Direction, b: Direction) => Math.acos(clamp(dot(a, b), -1, 1)) / DEGREE;

export const middleOf = (directions: readonly Direction[]): Direction => {
	const sum = directions.reduce(([x, y, z], [dx, dy, dz]) => [x + dx, y + dy, z + dz], [0, 0, 0]);
	const length = Math.hypot(...sum);
	return [sum[0] / length, sum[1] / length, sum[2] / length];
};

/** Turns the sky into points of the screen. It is a stereographic projection, which keeps the shape of the figures. */
export class Lens {
	private forward: Direction = [1, 0, 0];
	private right: Direction = [0, -1, 0];
	private up: Direction = [0, 0, 1];
	private x = 0;
	private y = 0;
	private scale = 1;

	/** Looks at a point, so that `fieldOfView` degrees fit across a circle of the screen. */
	aim({ turn, rise }: Aim, fieldOfView: number, circle: { x: number; y: number; radius: number }) {
		const [sinTurn, cosTurn] = [Math.sin(turn * DEGREE), Math.cos(turn * DEGREE)];
		const [sinRise, cosRise] = [Math.sin(rise * DEGREE), Math.cos(rise * DEGREE)];
		this.forward = [cosRise * cosTurn, cosRise * sinTurn, sinRise];
		this.right = [sinTurn, -cosTurn, 0];
		this.up = [-sinRise * cosTurn, -sinRise * sinTurn, cosRise];
		this.x = circle.x;
		this.y = circle.y;
		this.scale = circle.radius / Math.tan((fieldOfView * DEGREE) / 4);
	}

	/** @returns null for what is behind. */
	project(at: Direction): [x: number, y: number] | null {
		const ahead = dot(at, this.forward);
		if (ahead < -0.25) return null;
		return [
			this.x + (this.scale * dot(at, this.right)) / (1 + ahead),
			this.y - (this.scale * dot(at, this.up)) / (1 + ahead),
		];
	}

	/** Pixels a degree takes in the middle of the lens. */
	get pixelsPerDegree() {
		return (this.scale * DEGREE) / 2;
	}
}
