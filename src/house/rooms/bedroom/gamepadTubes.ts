import type { NeonTube } from "../../objects/neonSign";

const button = (x: number, y: number): NeonTube => ({
	closed: true,
	points: Array.from({ length: 8 }, (_, i) => {
		const angle = (i / 8) * Math.PI * 2;
		return [x + Math.cos(angle) * 0.09, y + Math.sin(angle) * 0.09] as const;
	}),
});

/** Neon in the shape of a gamepad. */
export const GAMEPAD_TUBES: readonly NeonTube[] = [
	{
		closed: true,
		points: [
			[-0.95, 0.5], [0, 0.42], [0.95, 0.5], [1.4, 0.1], [1.55, -0.55], [1.15, -0.75],
			[0.65, -0.25], [0, -0.2], [-0.65, -0.25], [-1.15, -0.75], [-1.55, -0.55], [-1.4, 0.1],
		],
	},
	{ points: [[-0.98, 0.15], [-0.55, 0.15]] },
	{ points: [[-0.765, 0.36], [-0.765, -0.06]] },
	button(0.65, 0.05),
	button(0.95, 0.25),
];
