/** What is drawn on top of a disc of `color`, with `shade`. */
type Surface = "craters" | "patches" | "clouds" | "bands" | "faintBands";

export interface Body {
	/** Right ascension, in hours. */
	hours: number;
	/** Declination, in degrees. */
	declination: number;
	/** Radius when seen up close. Not to scale: what matters is telling them apart. */
	size: number;
	color: string;
	shade: string;
	surface: Surface;
	/** Of its axis, in radians. */
	tilt?: number;
	hasRings?: boolean;
	/** A storm of this color. */
	spot?: string;
	hasIceCap?: boolean;
}

/** The moon and the planets, spread along the way the sun goes. They do not move: these are not their real positions. */
export const BODIES = {
	moon: { hours: 17.9, declination: -23.4, size: 2.1, color: "#d9d6cf", shade: "#8f8b86", surface: "craters" },
	mercury: { hours: 11.1, declination: 5.5, size: 0.55, color: "#b9a690", shade: "#6f5d4d", surface: "craters" },
	venus: { hours: 9.1, declination: 16.1, size: 0.9, color: "#f3dca6", shade: "#b98a46", surface: "clouds" },
	mars: { hours: 3.2, declination: 17.4, size: 0.75, color: "#e07a4a", shade: "#8b3a20", surface: "patches", hasIceCap: true },
	jupiter: { hours: 0.9, declination: 5.5, size: 1.7, color: "#e8c9a0", shade: "#9c6a42", surface: "bands", spot: "#c4532f" },
	saturn: { hours: 22, declination: -11.7, size: 1.35, color: "#ecd29a", shade: "#a37b45", surface: "bands", hasRings: true },
	uranus: { hours: 2.6, declination: 14.7, size: 1, color: "#a8e0e4", shade: "#4b8f9c", surface: "faintBands", tilt: 1.4 },
	neptune: { hours: 20.9, declination: -17, size: 1, color: "#6f93ff", shade: "#2a3fa8", surface: "faintBands" },
} as const satisfies Record<string, Body>;
