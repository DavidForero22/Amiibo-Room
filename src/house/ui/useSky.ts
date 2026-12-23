import { useCallback, useEffect, useMemo, useState } from "react";
import type { Sky } from "../engine/sky";
import { sunAt, type Coordinates } from "../state/sun";
import { fetchWeather, forgetWeather, houseWeather, readWeather, roundCoordinates, saveWeather, type WeatherReport } from "../state/weather";

/** "denied" is the browser saying no; "failed", that there was no location or no answer. */
export type WeatherStatus = "off" | "loading" | "on" | "denied" | "failed";

const MINUTE = 60_000;
const REFRESH_MS = 20 * MINUTE;
const LOCATE_MS = 15_000;

const canLocate = "geolocation" in navigator;

const locate = () =>
	new Promise<Coordinates>((resolve, reject) =>
		navigator.geolocation.getCurrentPosition(({ coords }) => resolve(roundCoordinates(coords)), reject, {
			enableHighAccuracy: false, maximumAge: 60 * MINUTE, timeout: LOCATE_MS,
		})
	);

/** Whether the browser would give the location without asking again. */
const isGranted = async () => {
	try {
		return (await navigator.permissions.query({ name: "geolocation" })).state === "granted";
	} catch {
		return false;
	}
};

const isRefusal = (error: unknown) =>
	error instanceof GeolocationPositionError && error.code === GeolocationPositionError.PERMISSION_DENIED;

/**
 * The sky over the house. It follows the clock of the device and, only if the
 * person asks for it, the sun and the weather of where they are. The location
 * is kept in memory, rounded, and forgotten with the page.
 */
export const useSky = () => {
	const [now, setNow] = useState(() => new Date());
	const [place, setPlace] = useState<Coordinates>();
	const [remembered] = useState(readWeather);
	const [report, setReport] = useState<WeatherReport | null>(remembered.report);
	const [status, setStatus] = useState<WeatherStatus>("off");
	/** To see any sky while testing. */
	const [sample, setSample] = useState<Sky | null>(null);

	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), MINUTE);
		return () => clearInterval(timer);
	}, []);

	/** Asks for the location, and the browser may show its own question. Call it only when the person wants it. */
	const turnOn = useCallback(async () => {
		setStatus("loading");
		try {
			const found = await locate();
			const latest = await fetchWeather(found);
			saveWeather(latest);
			setPlace(found);
			setReport(latest);
			setStatus("on");
		} catch (error) {
			if (isRefusal(error)) forgetWeather();
			setReport(null);
			setStatus(isRefusal(error) ? "denied" : "failed");
		}
	}, []);

	const turnOff = useCallback(() => {
		forgetWeather();
		setPlace(undefined);
		setReport(null);
		setStatus("off");
	}, []);

	// Said yes on another visit. If the browser would ask again, it waits for the button
	useEffect(() => {
		if (!remembered.isWanted || !canLocate) return;
		let left = false;
		void isGranted().then((granted) => {
			if (left) return;
			if (granted) void turnOn();
			else setReport(null);
		});
		return () => {
			left = true;
		};
	}, [remembered, turnOn]);

	useEffect(() => {
		if (!place) return;
		let left = false;
		const timer = setInterval(() => {
			if (document.visibilityState === "hidden") return;
			fetchWeather(place)
				.then((latest) => {
					if (left) return;
					saveWeather(latest);
					setReport(latest);
				})
				// The last one is good enough until the next try
				.catch(console.warn);
		}, REFRESH_MS);
		return () => {
			left = true;
			clearInterval(timer);
		};
	}, [place]);

	const sky = useMemo((): Sky => {
		if (sample) return sample;
		const sun = sunAt(now, place);
		const { weather, strength } = report ?? houseWeather(sun);
		return { ...sun, weather, strength };
	}, [now, place, report, sample]);

	return { sky, canLocate, status, turnOn, turnOff, setSample };
};

export type SkyControls = ReturnType<typeof useSky>;
