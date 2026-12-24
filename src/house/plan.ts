/**
 * The house on paper: which rooms there are, where they are, how many figures
 * open them and which doors join them. Doors and minimap are made from this.
 */

export interface RoomPlan {
	/** 0 is the ground floor. */
	floor: number;
	/** First and last column it takes up: from 1 to 4 in the house, 5 is the street. */
	columns: readonly [number, number];
	/** Figures needed to open it; "all" for the whole catalogue. */
	unlockAt: number | "all";
	/** It does not show on the map until it is found. */
	secret?: true;
	/** In the open air: figures do not live there. */
	isOutdoors?: true;
}

export const PLAN = {
	bedroom: { floor: 1, columns: [3, 3], unlockAt: 0 },
	outside: { floor: 0, columns: [5, 5], unlockAt: 0, isOutdoors: true },
	kitchen: { floor: 0, columns: [3, 3], unlockAt: 6 },
	bathroom: { floor: 1, columns: [4, 4], unlockAt: 14 },
	garage: { floor: 0, columns: [4, 4], unlockAt: 24 },
	livingRoom: { floor: 0, columns: [2, 2], unlockAt: 38 },
	laundry: { floor: -1, columns: [3, 4], unlockAt: 55 },
	arcade: { floor: -1, columns: [1, 2], unlockAt: 75 },
	greenhouse: { floor: 0, columns: [1, 1], unlockAt: 100 },
	library: { floor: 1, columns: [2, 2], unlockAt: 130 },
	darkroom: { floor: 1, columns: [1, 1], unlockAt: 165, secret: true },
	attic: { floor: 2, columns: [2, 3], unlockAt: 205 },
	roof: { floor: 3, columns: [1, 4], unlockAt: "all" },
} as const satisfies Record<string, RoomPlan>;

export type RoomId = keyof typeof PLAN;

/** Size of the catalogue in December 2026, for when the real one is not known yet. */
export const LAST_KNOWN_SIZE = 260;

/** Where the van leaves the parcels. */
export const DOORSTEP = "outside" satisfies RoomId;

/** Which side of each room a door is on is worked out from the plan. */
export const DOORS = [
	["bedroom", "kitchen"],
	["bedroom", "bathroom"],
	["bedroom", "library"],
	["kitchen", "livingRoom"],
	["kitchen", "garage"],
	["garage", "laundry"],
	["laundry", "arcade"],
	["livingRoom", "greenhouse"],
	["library", "darkroom"],
	["library", "attic"],
	["attic", "roof"],
] as const satisfies readonly (readonly [RoomId, RoomId])[];

/** The front door only leads in: one goes out from the map. */
export const WAY_IN = { from: DOORSTEP, to: "bedroom" } as const satisfies { from: RoomId; to: RoomId };

export const ROOM_IDS = Object.keys(PLAN) as RoomId[];
