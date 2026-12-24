import type { Item } from "../engine/Item";
import type { LiveRoom } from "../engine/LiveRoom";

/** Questions about a room that several achievements ask. */

export const distanceOnFloor = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

/** One stands right on the other, and not on a shelf between them. */
export const isOnTopOf = (room: LiveRoom, top: Item, bottom: Item, reach = 0.3) => {
	if (top === bottom || top.isGuided || bottom.isGuided ) return false;
	const gap = top.position.y - top.below - (bottom.position.y + bottom.above);
	return Math.abs(gap) < 0.15 && distanceOnFloor(top.position, bottom.position) < reach && !room.standsOnFixed(top);
};

/**
 * Those that somebody has put where they are. The rest may stand anywhere by
 * themselves: new ones and those of a tidy room are sent to the free places.
 */
export const placedByHand = (figures: readonly Item[]) => figures.filter((figure) => figure.wasCarried);

/** How many there are in the tallest pile. */
export const tallestPile = (room: LiveRoom, items: readonly Item[], reach?: number) => {
	const heightFrom = (item: Item): number =>
		1 + Math.max(0, ...items.filter((other) => other.isResting && isOnTopOf(room, other, item, reach)).map(heightFrom));
	return Math.max(0, ...items.filter((item) => item.isResting).map(heightFrom));
};

/** Counts what is done without a break. @returns whether it has been done enough times in a row. */
export const createStreak = (room: LiveRoom, times: number, pause: number) => {
	let count = 0;
	let last = -Infinity;
	return () => {
		count = room.time - last < pause ? count + 1 : 1;
		last = room.time;
		return count >= times;
	};
};
