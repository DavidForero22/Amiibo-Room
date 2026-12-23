export const WEATHERS = ["clear", "cloudy", "fog", "rain", "snow", "storm"] as const;
export type Weather = (typeof WEATHERS)[number];

/** What there is above the house. Rooms in the open air follow it; the rest do not look. */
export interface Sky {
	/** Height of the sun over the horizon in degrees, negative at night. */
	sunHeight: number;
	/** From -1, where it rises, to 1, where it sets. */
	sunSide: number;
	weather: Weather;
	/** From 0 to 1: drizzle or downpour, a few clouds or none of the blue. */
	strength: number;
}

/** Lamps go on a little before the sun is gone, and earlier in bad weather. */
export const isDark = ({ sunHeight, weather, strength }: Sky) => sunHeight < (weather === "storm" ? 20 + strength * 20 : 1);
