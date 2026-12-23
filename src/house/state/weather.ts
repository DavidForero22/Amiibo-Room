import { WEATHERS, type Sky } from "../engine/sky";
import { STORAGE_KEYS } from "../../storageKeys";
import type { Coordinates } from "./sun";

/** The weather somewhere, and when it was asked for. */
export interface WeatherReport extends Pick<Sky, "weather" | "strength"> {
	at: number;
}

const URL_BASE = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 10_000;
/** Older than this it says nothing about now. */
const FRESH_MS = 3_600_000;

type Conditions = Omit<WeatherReport, "at">;

/** Codes of the World Meteorological Organization, as the service lists them. */
const BY_CODE: Record<number, Conditions> = {
	0: { weather: "clear", strength: 0 }, 1: { weather: "clear", strength: 0.2 },
	2: { weather: "cloudy", strength: 0.45 }, 3: { weather: "cloudy", strength: 1 },
	45: { weather: "fog", strength: 0.8 }, 48: { weather: "fog", strength: 1 },
	51: { weather: "rain", strength: 0.2 }, 53: { weather: "rain", strength: 0.35 }, 55: { weather: "rain", strength: 0.5 },
	56: { weather: "rain", strength: 0.2 }, 57: { weather: "rain", strength: 0.5 },
	61: { weather: "rain", strength: 0.4 }, 63: { weather: "rain", strength: 0.65 }, 65: { weather: "rain", strength: 1 },
	66: { weather: "rain", strength: 0.4 }, 67: { weather: "rain", strength: 1 },
	71: { weather: "snow", strength: 0.35 }, 73: { weather: "snow", strength: 0.65 }, 75: { weather: "snow", strength: 1 },
	77: { weather: "snow", strength: 0.25 },
	80: { weather: "rain", strength: 0.45 }, 81: { weather: "rain", strength: 0.7 }, 82: { weather: "rain", strength: 1 },
	85: { weather: "snow", strength: 0.45 }, 86: { weather: "snow", strength: 1 },
	95: { weather: "storm", strength: 0.7 }, 96: { weather: "storm", strength: 0.8 },
	97: { weather: "storm", strength: 1 }, 99: { weather: "storm", strength: 1 },
};

/** The weather of the game, for those who do not share theirs: sunny days and rainy nights. */
export const houseWeather = ({ sunHeight }: Pick<Sky, "sunHeight">): Conditions =>
	sunHeight > 0 ? { weather: "clear", strength: 0.2 } : { weather: "rain", strength: 0.6 };

/** One decimal is about 10 km: enough for the weather, and nobody's address. */
export const roundCoordinates = ({ latitude, longitude }: Coordinates): Coordinates => ({
	latitude: Math.round(latitude * 10) / 10,
	longitude: Math.round(longitude * 10) / 10,
});

/** Asks Open-Meteo, which needs no key. Throws if there is no answer. */
export const fetchWeather = async (place: Coordinates): Promise<WeatherReport> => {
	const { latitude, longitude } = roundCoordinates(place);
	const response = await fetch(`${URL_BASE}?latitude=${latitude}&longitude=${longitude}&current=weather_code`, {
		signal: AbortSignal.timeout(TIMEOUT_MS), referrerPolicy: "no-referrer", credentials: "omit",
	});
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	const answer = (await response.json()) as { current?: { weather_code?: number } };
	const conditions = BY_CODE[answer.current?.weather_code ?? -1];
	if (!conditions) throw new Error("Unknown weather");
	return { ...conditions, at: Date.now() };
};

/** What is remembered: that the person said yes and the last weather, never the place. */
interface Remembered {
	isWanted: boolean;
	report: WeatherReport | null;
}

const isReport = (value: unknown): value is WeatherReport => {
	if (typeof value !== "object" || value === null) return false;
	const { weather, strength, at } = value as Record<string, unknown>;
	return WEATHERS.some((one) => one === weather) && Number.isFinite(strength) && Number.isFinite(at);
};

export const readWeather = (): Remembered => {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.houseWeather) ?? "null");
		if (typeof stored !== "object" || stored === null) return { isWanted: false, report: null };
		const { report } = stored as { report?: unknown };
		return { isWanted: true, report: isReport(report) && Date.now() - report.at < FRESH_MS ? report : null };
	} catch {
		return { isWanted: false, report: null };
	}
};

export const saveWeather = (report: WeatherReport) => {
	try {
		localStorage.setItem(STORAGE_KEYS.houseWeather, JSON.stringify({ report }));
	} catch {
		// It will be asked for again next time
	}
};

export const forgetWeather = () => {
	try {
		localStorage.removeItem(STORAGE_KEYS.houseWeather);
	} catch {
		// Nothing was saved either
	}
};
