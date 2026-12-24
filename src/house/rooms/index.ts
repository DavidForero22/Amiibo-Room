import type { RoomDefinition } from "../engine/defineRoom";
import type { RoomId } from "../plan";

/**
 * The rooms that are already built, of all those in the plan. Each one is
 * downloaded when it is needed. Doors to the others do not show yet.
 */
const ROOMS = {
	bedroom: () => import("./bedroom"),
	outside: () => import("./outside"),
	kitchen: () => import("./kitchen"),
	bathroom: () => import("./bathroom"),
	garage: () => import("./garage"),
	livingRoom: () => import("./livingRoom"),
	laundry: () => import("./laundry"),
	arcade: () => import("./arcade"),
	greenhouse: () => import("./greenhouse"),
	library: () => import("./library"),
	darkroom: () => import("./darkroom"),
	attic: () => import("./attic"),
	roof: () => import("./roof"),
} satisfies Partial<Record<RoomId, () => Promise<{ default: RoomDefinition }>>>;

export type BuiltRoomId = keyof typeof ROOMS;

export const BUILT_ROOMS = Object.keys(ROOMS) as BuiltRoomId[];

export const isBuilt = (room: string): room is BuiltRoomId => room in ROOMS;

export const loadRoom = async (id: BuiltRoomId): Promise<RoomDefinition> => (await ROOMS[id]()).default;
