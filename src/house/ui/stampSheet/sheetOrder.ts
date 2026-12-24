import { ACHIEVEMENT_IDS, ACHIEVEMENTS, FREE_NUMBERS, numberOf, placeOf, type AchievementId, type Place, type Rarity } from "../../achievements/catalogue";
import { PLAN, type RoomId } from "../../plan";
import type { Won } from "../../state/achievements";

export const ORDERS = ["name", "date", "rarity", "place"] as const;
export type Order = (typeof ORDERS)[number];

/** The last one is not a filter: a single achievement has it. */
export const RARITY_FILTERS = ["bronze", "silver", "gold"] as const satisfies Rarity[];
const RARITIES: readonly Rarity[] = [...RARITY_FILTERS, "platinum"];

export const starsOf = (rarity: Rarity) => RARITIES.indexOf(rarity) + 1;

export interface Stamp {
	number: number;
	id: AchievementId;
	rarity: Rarity;
	place: Place;
	/** Only once it has been won. */
	wonAt?: string;
}

/** A place on the sheet for an achievement that does not exist yet. */
export interface FreeStamp {
	number: number;
	id?: undefined;
}

export type Cell = Stamp | FreeStamp;

export interface View {
	order: Order;
	isDescending: boolean;
	/** Only these; if there are none, all of them. */
	rarities: readonly Rarity[];
	place: Place | null;
}

export const FIRST_VIEW: View = { order: "date", isDescending: true, rarities: [], place: null };

/** Asking again for the same order turns it around. */
export const orderedBy = (view: View, order: Order): View =>
	view.order === order ? { ...view, isDescending: !view.isDescending } : { ...view, order, isDescending: order === "date" };

export const stampsOf = (won: Won): Stamp[] =>
	ACHIEVEMENT_IDS.map((id) => ({ number: numberOf(id), id, rarity: ACHIEVEMENTS[id].rarity, place: placeOf(id), wonAt: won[id] }));

const FREE: readonly FreeStamp[] = FREE_NUMBERS.map((number) => ({ number }));

/** From the roof down to the basement, and from left to right. */
const DOWNSTAIRS: readonly Place[] = [
	"house",
	...(Object.keys(PLAN) as RoomId[]).sort((a, b) => PLAN[b].floor - PLAN[a].floor || PLAN[a].columns[0] - PLAN[b].columns[0]),
];

export const matches = ({ rarity, place }: Stamp, view: Pick<View, "rarities" | "place">) =>
	(!view.place || place === view.place) && (!view.rarities.length || view.rarities.includes(rarity));

export const hasFilters = ({ rarities, place }: View) => place !== null || rarities.length > 0;

/**
 * The stamps in the order they are on the sheet. Those still to be won go last
 * by name and by date, as neither is known: there they follow their numbers.
 */
export const arrange = (stamps: readonly Stamp[], view: View, nameOf: (id: AchievementId) => string, language?: string): Cell[] => {
	const { compare } = new Intl.Collator(language);
	const direction = view.isDescending ? -1 : 1;
	const needsWinning = view.order === "name" || view.order === "date";
	const by: Record<Order, (a: Stamp, b: Stamp) => number> = {
		name: (a, b) => compare(nameOf(a.id), nameOf(b.id)),
		date: (a, b) => (a.wonAt ?? "").localeCompare(b.wonAt ?? ""),
		rarity: (a, b) => starsOf(a.rarity) - starsOf(b.rarity),
		place: (a, b) => DOWNSTAIRS.indexOf(a.place) - DOWNSTAIRS.indexOf(b.place),
	};
	const cells: Cell[] = stamps.filter((stamp) => matches(stamp, view));
	if (!hasFilters(view)) cells.push(...FREE);
	return cells.sort((a, b) => {
		const isWon = Number(Boolean(b.id && b.wonAt)) - Number(Boolean(a.id && a.wonAt));
		const byNumber = a.number - b.number;
		if (needsWinning && (isWon || !a.id || !a.wonAt)) return isWon || byNumber;
		if (!a.id || !b.id) return Number(!a.id) - Number(!b.id) || byNumber;
		return by[view.order](a, b) * direction || isWon || byNumber;
	});
};
