import { DOOR_BULBS, type Passage } from "../engine/passage";
import { doorsOf, figuresToOpen, nextToOpen } from "../planQueries";
import { BUILT_ROOMS, isBuilt, type BuiltRoomId } from "../rooms";

interface HouseState {
	/** Figures in the whole house. */
	figures: number;
	catalogSize: number;
	visited: readonly BuiltRoomId[];
	isFull: (room: BuiltRoomId) => boolean;
}

/** The doors of a room as they are now. */
export const passagesOf = (room: BuiltRoomId, { figures, catalogSize, visited, isFull }: HouseState): Passage[] => {
	const next = nextToOpen(BUILT_ROOMS, figures, catalogSize);
	return doorsOf(room).flatMap(({ side, to }) => {
		if (!isBuilt(to)) return [];
		const needed = figuresToOpen(to, catalogSize);
		return [{
			side,
			name: `house.${to}.name` as const,
			label: `house.${to}.door` as const,
			isOpen: figures >= needed,
			isNew: figures >= needed && !visited.includes(to),
			isFull: isFull(to),
			// With the largest rooms there would be more bulbs than wall: only the next door has them
			bulbs: to === next ? Math.floor((figures / needed) * DOOR_BULBS) : null,
			missing: Math.max(0, needed - figures),
		}];
	});
};

/** The room behind a door. */
export const roomBehind = (room: BuiltRoomId, side: Passage["side"]): BuiltRoomId | undefined => {
	const to = doorsOf(room).find((door) => door.side === side)?.to;
	return to && isBuilt(to) ? to : undefined;
};
