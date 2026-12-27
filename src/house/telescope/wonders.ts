export interface Wonder {
	/** Right ascension, in hours. */
	hours: number;
	/** Declination, in degrees. */
	declination: number;
	/** Radius in degrees of sky. A little larger than it is, the smallest ones much larger. */
	size: number;
	/** Degrees across the lens from which it can be discovered. It shows faintly from two and a half times farther. */
	close: number;
	/** Of its dot seen from far, and of its page in the notebook. */
	color: string;
}

/** What is neither a figure of stars nor a planet. What moves in the real sky stays still here. */
export const WONDERS = {
	andromeda: { hours: 0.712, declination: 41.27, size: 2.2, close: 22, color: "#c3ccee" },
	magellanicCloud: { hours: 5.39, declination: -69.76, size: 3.4, close: 28, color: "#b9c4f0" },
	orionNebula: { hours: 5.588, declination: -5.39, size: 0.75, close: 12, color: "#f29ab8" },
	helix: { hours: 22.494, declination: -20.84, size: 0.42, close: 5, color: "#7fd0cc" },
	butterfly: { hours: 17.229, declination: -37.1, size: 0.38, close: 4.5, color: "#e8a0a8" },
	pleiades: { hours: 3.783, declination: 24.12, size: 1.1, close: 16, color: "#a8c4ff" },
	blackHole: { hours: 12.514, declination: 12.39, size: 0.26, close: 3, color: "#ff9a3c" },
	// From far away it passes for one more blue star, as it did when it was first listed
	ton618: { hours: 12.474, declination: 31.48, size: 0.28, close: 3, color: "#bcd8ff" },
	pulsar: { hours: 19.362, declination: 21.88, size: 0.26, close: 3, color: "#bfe0ff" },
	supernova: { hours: 5.591, declination: -69.27, size: 0.2, close: 2.5, color: "#ffd2a0" },
	interstellarComet: { hours: 8.2, declination: 17.5, size: 0.34, close: 4, color: "#bff0d8" },
	kleopatra: { hours: 15.4, declination: -14.5, size: 0.22, close: 2.5, color: "#b5a392" },
	twoSuns: { hours: 19.27, declination: 51.76, size: 0.28, close: 3, color: "#ffc070" },
	voyager: { hours: 17.22, declination: 12.1, size: 0.24, close: 2.5, color: "#e2c278" },
} as const satisfies Record<string, Wonder>;

export type WonderId = keyof typeof WONDERS;
