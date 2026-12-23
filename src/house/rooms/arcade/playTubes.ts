import type { NeonTube } from "../../objects/neonSign";

const CYAN = 0x35c8e8;
const letter = (x: number, points: readonly (readonly [number, number])[]): NeonTube => ({
	straight: true, points: points.map(([across, up]) => [x + across, up] as const),
});

/** The word PLAY in capitals, underlined. */
export const PLAY_TUBES: readonly NeonTube[] = [
	letter(-1.2, [[0, -0.35], [0, 0.35], [0.32, 0.35], [0.42, 0.18], [0.32, 0], [0, 0]]),
	letter(-0.52, [[0, 0.35], [0, -0.35], [0.4, -0.35]]),
	letter(0.08, [[0, -0.35], [0.24, 0.35], [0.48, -0.35]]),
	letter(0.08, [[0.09, -0.1], [0.39, -0.1]]),
	letter(0.76, [[0, 0.35], [0.22, 0.02], [0.44, 0.35]]),
	letter(0.76, [[0.22, 0.02], [0.22, -0.35]]),
	{ points: [[-1.35, -0.56], [1.35, -0.56]], straight: true, color: CYAN },
];
