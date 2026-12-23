import type { Vector3 } from "three";
import type { SoundMaterial } from "./sound";
import { clamp } from "./math";
import type { Item } from "./Item";

/** A flat top where things can stand. */
export interface Surface {
	y: number;
	left: number;
	right: number;
	back: number;
	front: number;
	material: SoundMaterial;
	/** Set on round tops. */
	radius?: number;
}

export const isOver = (surface: Surface, { x, z }: Vector3, margin = 0) =>
	x > surface.left - margin && x < surface.right + margin && z > surface.back - margin && z < surface.front + margin;

/** The highest surface below a point. */
export const surfaceBelow = (surfaces: readonly Surface[], point: Vector3, margin = 0): Surface | undefined => {
	let best: Surface | undefined;
	for (const surface of surfaces) {
		if (surface.y > point.y + 0.06 || !isOver(surface, point, margin)) continue;
		if (!best || surface.y > best.y) best = surface;
	}
	return best;
};

/** Moves a point the least needed for something of that radius to stand fully on top. */
export const keepInside = (surface: Surface, point: Vector3, radius: number) => {
	const centerX = (surface.left + surface.right) / 2;
	const centerZ = (surface.back + surface.front) / 2;
	if (surface.radius) {
		const reach = Math.max(0, surface.radius - radius);
		const distance = Math.hypot(point.x - centerX, point.z - centerZ);
		if (distance > reach) {
			point.x = centerX + ((point.x - centerX) / distance) * reach;
			point.z = centerZ + ((point.z - centerZ) / distance) * reach;
		}
		return point;
	}
	const fit = (value: number, min: number, max: number, center: number) =>
		max - min < radius * 2 ? center : clamp(value, min + radius, max - radius);
	point.x = fit(point.x, surface.left, surface.right, centerX);
	point.z = fit(point.z, surface.back, surface.front, centerZ);
	return point;
};

/** Finds a place for `item` near a point, making room between its neighbours. */
export const findPlace = (surface: Surface, point: Vector3, item: Item, others: readonly Item[]) => {
	keepInside(surface, point, item.foot);
	for (let pass = 0; pass < 5; pass++) {
		for (const other of others) {
			if (other === item || other.isGuided || Math.abs(other.position.y - surface.y) > 0.5) continue;
			const dx = point.x - other.position.x;
			const dz = point.z - other.position.z;
			const distance = Math.hypot(dx, dz) || 0.01;
			const needed = item.radius + other.radius;
			if (distance >= needed) continue;
			point.x += (dx / distance) * (needed - distance) || 0.05;
			point.z += (dz / distance) * (needed - distance);
		}
		keepInside(surface, point, item.foot);
	}
	point.y = surface.y;
	return point;
};
