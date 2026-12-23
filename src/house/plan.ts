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
	/** The sky is seen from it, through a window or not. */
	showsSky?: true;
}

export const PLAN = {
	bedroom: { floor: 1, columns: [3, 3], unlockAt: 0, showsSky: true },
	outside: { floor: 0, columns: [5, 5], unlockAt: 0, isOutdoors: true },
	kitchen: { floor: 0, columns: [3, 3], unlockAt: 6, showsSky: true },
	bathroom: { floor: 1, columns: [4, 4], unlockAt: 14 },
	laundry: { floor: -1, columns: [3, 4], unlockAt: 24 },
	livingRoom: { floor: 0, columns: [2, 2], unlockAt: 38 },
	arcade: { floor: -1, columns: [1, 2], unlockAt: 55 },
	garage: { floor: 0, columns: [4, 4], unlockAt: 75, showsSky: true },
	greenhouse: { floor: 0, columns: [1, 1], unlockAt: 100, showsSky: true },
	library: { floor: 1, columns: [2, 2], unlockAt: 130 },
	darkroom: { floor: 1, columns: [1, 1], unlockAt: 165, secret: true },
	attic: { floor: 2, columns: [2, 3], unlockAt: 205, showsSky: true },
	roof: { floor: 3, columns: [1, 4], unlockAt: "all", showsSky: true },
} as const satisfies Record<string, RoomPlan>;

export type RoomId = keyof typeof PLAN;

/** Where the van leaves the parcels. */
export const DOORSTEP = "outside" satisfies RoomId;

/** Which side of each room a door is on is worked out from the plan. */
export const DOORS = [
	["bedroom", "outside"],
	["bedroom", "kitchen"],
	["bedroom", "bathroom"],
	["bedroom", "library"],
	["kitchen", "livingRoom"],
	["kitchen", "garage"],
	["kitchen", "laundry"],
	["laundry", "arcade"],
	["livingRoom", "greenhouse"],
	["library", "darkroom"],
	["library", "attic"],
	["attic", "roof"],
] as const satisfies readonly (readonly [RoomId, RoomId])[];

export const ROOM_IDS = Object.keys(PLAN) as RoomId[];
