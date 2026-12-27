/** What the notebook draws on its disc. */
type Surface = "craters" | "patches" | "clouds" | "bands" | "faintBands";

export interface Body {
	/** Right ascension, in hours. */
	hours: number;
	/** Declination, in degrees. */
	declination: number;
	/** Radius when seen up close. Not to scale: what matters is telling them apart. */
	size: number;
	color: string;
	surface: Surface;
	/** Of its axis, in radians. */
	tilt?: number;
	hasRings?: boolean;
	/** It has a great storm. */
	spot?: boolean;
}

/** The moon and the planets, spread along the way the sun goes. They do not move: these are not their real positions. */
export const BODIES = {
	moon: { hours: 17.9, declination: -23.4, size: 2.1, color: "#d9d6cf", surface: "craters" },
	mercury: { hours: 11.1, declination: 5.5, size: 0.55, color: "#b9a690", surface: "craters" },
	venus: { hours: 9.1, declination: 16.1, size: 0.9, color: "#f3dca6", surface: "clouds" },
	mars: { hours: 3.2, declination: 17.4, size: 0.75, color: "#e07a4a", surface: "patches" },
	jupiter: { hours: 0.9, declination: 5.5, size: 1.7, color: "#e8c9a0", surface: "bands", spot: true },
	saturn: { hours: 22, declination: -11.7, size: 1.35, color: "#ecd29a", surface: "bands", hasRings: true },
	uranus: { hours: 2.6, declination: 14.7, size: 1, color: "#a8e0e4", surface: "faintBands", tilt: 1.4 },
	neptune: { hours: 20.9, declination: -17, size: 1, color: "#6d9be0", surface: "faintBands" },
} as const satisfies Record<string, Body>;

export type BodyId = keyof typeof BODIES;
