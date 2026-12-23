import type { Sky } from "../engine/sky";

/** In degrees. Rounded, because nothing here needs to know more. */
export interface Coordinates {
	latitude: number;
	longitude: number;
}

const DEGREE = Math.PI / 180;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Without a location: the longitude that goes with the clock, and a latitude with ordinary days. */
const guessCoordinates = (date: Date): Coordinates => ({ latitude: 40, longitude: -date.getTimezoneOffset() / 4 });

/** Where the sun is. Right to a degree or so, plenty to light a garden. */
export const sunAt = (date: Date, place = guessCoordinates(date)): Pick<Sky, "sunHeight" | "sunSide"> => {
	const dayOfYear = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / DAY;
	const tilt = -23.44 * Math.cos(((dayOfYear + 10) / 365.25) * 2 * Math.PI) * DEGREE;
	const solarHour = (date.getTime() % DAY) / HOUR + place.longitude / 15;
	const angle = (((solarHour + 24) % 24) - 12) * 15 * DEGREE;
	const latitude = place.latitude * DEGREE;
	const height = Math.asin(
		Math.sin(latitude) * Math.sin(tilt) + Math.cos(latitude) * Math.cos(tilt) * Math.cos(angle)
	);
	return { sunHeight: height / DEGREE, sunSide: Math.sin(angle) };
};
