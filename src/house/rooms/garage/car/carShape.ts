/**
 * Sizes shared by the pieces of the car, which are separate objects because
 * each answers to its own tap. All are placed at the same point: the middle of
 * the car, on the floor. It looks towards the camera.
 */
export const CAR = {
	width: 2.9,
	/** From its middle to each bumper. */
	reach: 2.4,
	/** Under the body, and the top of its sides. */
	bottom: 0.42,
	waist: 1.32,
	roof: 2.42,
	cabin: { width: 2.3, back: -2.1, front: 0.55 },
	hood: { width: 2, back: 0.6, front: 2.3 },
} as const;
