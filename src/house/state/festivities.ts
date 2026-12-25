import type { Festivity } from "../engine/festivity";

/** What is celebrated today, which twice in a while is not the same in the street and indoors. */
export interface Celebration {
	outside: Festivity;
	inside: Festivity;
}

const DAY = 86_400_000;

/**
 * Chinese New Year, as month and day. By hand, because the calendar of the
 * browser is a day out in some years. After the last one it is not celebrated.
 */
const LUNAR_NEW_YEAR: Record<number, readonly [month: number, day: number]> = {
	2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31],
	2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12],
};

/** Days are counted in UTC, so that changing the clocks does not make one shorter. */
const dayOf = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day) / DAY;

/** Easter Sunday in the Gregorian calendar. */
const easterOf = (year: number) => {
	const golden = year % 19;
	const century = Math.floor(year / 100);
	const rest = year % 100;
	const moon = (19 * golden + century - Math.floor(century / 4) - Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3) + 15) % 30;
	const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(rest / 4) - moon - (rest % 4)) % 7;
	const late = Math.floor((golden + 11 * moon + 22 * weekday) / 451);
	const count = moon + weekday - 7 * late + 114;
	return dayOf(year, Math.floor(count / 31), (count % 31) + 1);
};

interface Season {
	festivity: Festivity;
	/** The day itself, and how many days before and after it lasts. */
	peak: number;
	before: number;
	after: number;
}

/** The festivities of a year. On a tie, the first dresses the street and the last the rooms. */
const seasonsOf = (year: number): Season[] => {
	const easter = easterOf(year);
	const lunar = LUNAR_NEW_YEAR[year];
	return [
		...(lunar ? [{ festivity: "lunarNewYear", peak: dayOf(year, ...lunar), before: 5, after: 5 } as const] : []),
		{ festivity: "carnival", peak: easter - 47, before: 5, after: 5 },
		{ festivity: "saintPatrick", peak: dayOf(year, 3, 17), before: 9, after: 0 },
		{ festivity: "easter", peak: easter, before: 5, after: 5 },
		{ festivity: "halloween", peak: dayOf(year, 10, 31), before: 5, after: 4 },
		{ festivity: "christmas", peak: dayOf(year, 12, 25), before: 3, after: 6 },
	];
};

/** What is celebrated on a day, by the clock of the device. When two meet, the nearest one wins. */
export const celebrationOn = (date: Date): Celebration | null => {
	const today = dayOf(date.getFullYear(), date.getMonth() + 1, date.getDate());
	const current = seasonsOf(date.getFullYear()).filter(
		({ peak, before, after }) => today >= peak - before && today <= peak + after
	);
	if (!current.length) return null;
	const distance = ({ peak }: Season) => Math.abs(today - peak);
	const nearest = Math.min(...current.map(distance));
	const winners = current.filter((season) => distance(season) === nearest);
	return { outside: winners[0].festivity, inside: winners[winners.length - 1].festivity };
};
