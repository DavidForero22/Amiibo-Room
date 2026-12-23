import type { Side } from "./engine/passage";
import { DOORS, PLAN, type RoomId, type RoomPlan } from "./plan";

export interface DoorPlan {
	side: Side;
	to: RoomId;
}

export const isOutdoors = (room: RoomId) => Boolean((PLAN[room] as RoomPlan).isOutdoors);

export const hasWindow = (room: RoomId) => Boolean((PLAN[room] as RoomPlan).hasWindow);

const sideTowards = (from: RoomId, to: RoomId): Side => {
	const [here, there] = [PLAN[from], PLAN[to]];
	if (isOutdoors(to)) return "out";
	if (isOutdoors(from)) return "in";
	if (there.floor !== here.floor) return there.floor > here.floor ? "up" : "down";
	return there.columns[0] > here.columns[0] ? "right" : "left";
};

/** The doors of a room, seen from inside it. */
export const doorsOf = (room: RoomId): DoorPlan[] =>
	DOORS.flatMap<DoorPlan>(([a, b]) => {
		if (a === room) return [{ side: sideTowards(a, b), to: b }];
		if (b === room) return [{ side: sideTowards(b, a), to: a }];
		return [];
	});

/** Figures needed to open a room. `catalogSize` is only needed for those that ask for all of them. */
export const figuresToOpen = (room: RoomId, catalogSize = Infinity): number => {
	const { unlockAt } = PLAN[room];
	return unlockAt === "all" ? catalogSize : unlockAt;
};

export const isOpen = (room: RoomId, figures: number, catalogSize?: number) =>
	figures >= figuresToOpen(room, catalogSize);

/** It has a hidden door, and is not spoken of until someone goes in. */
export const isSecret = (room: RoomId) => Boolean((PLAN[room] as RoomPlan).secret);

/** Of the given rooms, the one that opens next, leaving secrets out. */
export const nextToOpen = (rooms: readonly RoomId[], figures: number, catalogSize?: number): RoomId | undefined =>
	rooms
		.filter((room) => !isSecret(room) && !isOpen(room, figures, catalogSize))
		.sort((a, b) => figuresToOpen(a, catalogSize) - figuresToOpen(b, catalogSize))[0];
