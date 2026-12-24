/** One bar, in steps of the same length. Notes are MIDI numbers and 0 is a rest. */
interface Bar {
	lead: readonly number[];
	bass: readonly number[];
	/** Notes strummed together on the steps marked in the song's `strum`. */
	chord: readonly number[];
}

export interface Song {
	/** Colours of the sleeve and of the record's label. */
	paper: string;
	ink: string;
	/** Seconds each step lasts. */
	step: number;
	strum: readonly (0 | 1)[];
	/** Steps with a stroke of the brushes. */
	brush: readonly (0 | 1)[];
	bars: readonly Bar[];
	/** Played by an old console instead of by a band. */
	isChip?: boolean;
}

/** Our own tunes: there is nobody to pay and nothing to download. */
export const SONGS = {
	bossa: {
		paper: "#c9573f", ink: "#f0d9a8", step: 0.2,
		strum: [0, 1, 0, 1, 0, 0, 1, 0], brush: [1, 0, 1, 0, 1, 0, 1, 0],
		bars: [
			{ chord: [65, 69, 72], bass: [38, 0, 0, 45, 45, 0, 0, 38], lead: [0, 81, 0, 77, 0, 0, 76, 77] },
			{ chord: [65, 67, 71], bass: [43, 0, 0, 38, 38, 0, 0, 43], lead: [74, 0, 0, 71, 0, 0, 67, 0] },
			{ chord: [64, 67, 71], bass: [36, 0, 0, 43, 43, 0, 0, 36], lead: [0, 76, 0, 74, 0, 72, 0, 71] },
			{ chord: [64, 67, 73], bass: [45, 0, 0, 40, 40, 0, 0, 45], lead: [73, 0, 0, 0, 76, 0, 79, 0] },
		],
	},
	waltz: {
		paper: "#3d6f9e", ink: "#e9eef2", step: 0.21,
		strum: [0, 0, 1, 0, 1, 0], brush: [0, 0, 0, 0, 0, 0],
		bars: [
			{ chord: [60, 64, 69], bass: [45, 0, 0, 0, 0, 0], lead: [76, 0, 0, 0, 72, 74] },
			{ chord: [60, 65, 69], bass: [41, 0, 0, 0, 0, 0], lead: [76, 0, 77, 0, 81, 0] },
			{ chord: [60, 64, 67], bass: [48, 0, 0, 0, 0, 0], lead: [79, 0, 0, 0, 76, 0] },
			{ chord: [59, 62, 67], bass: [43, 0, 0, 0, 0, 0], lead: [74, 0, 0, 0, 0, 0] },
			{ chord: [60, 65, 69], bass: [41, 0, 0, 0, 0, 0], lead: [72, 0, 74, 0, 76, 0] },
			{ chord: [59, 64, 68], bass: [40, 0, 0, 0, 0, 0], lead: [74, 0, 71, 0, 68, 0] },
			{ chord: [60, 64, 69], bass: [45, 0, 0, 0, 40, 0], lead: [69, 0, 0, 0, 0, 0] },
		],
	},
	boogie: {
		paper: "#e8a03a", ink: "#31424a", step: 0.165,
		strum: [0, 0, 1, 0, 0, 0, 1, 0], brush: [0, 0, 1, 0, 0, 0, 1, 1],
		bars: [
			{ chord: [64, 67, 70], bass: [36, 0, 40, 0, 43, 0, 45, 0], lead: [72, 75, 76, 0, 79, 0, 76, 0] },
			{ chord: [64, 67, 70], bass: [46, 0, 45, 0, 43, 0, 40, 0], lead: [0, 72, 0, 75, 72, 0, 0, 0] },
			{ chord: [63, 65, 69], bass: [41, 0, 45, 0, 48, 0, 50, 0], lead: [77, 0, 75, 77, 0, 81, 0, 77] },
			{ chord: [62, 65, 71], bass: [43, 0, 47, 0, 50, 0, 47, 0], lead: [79, 0, 77, 0, 74, 0, 71, 0] },
		],
	},
	disco: {
		paper: "#c8457a", ink: "#ffe3b0", step: 0.125,
		strum: [0, 0, 1, 0, 0, 0, 1, 0], brush: [0, 0, 1, 0, 0, 0, 1, 1],
		bars: [
			{ chord: [64, 69, 72], bass: [45, 0, 57, 45, 0, 57, 45, 57], lead: [76, 0, 0, 76, 0, 74, 72, 0] },
			{ chord: [65, 69, 72], bass: [41, 0, 53, 41, 0, 53, 41, 53], lead: [69, 0, 72, 0, 0, 0, 77, 0] },
			{ chord: [64, 67, 72], bass: [48, 0, 60, 48, 0, 60, 48, 60], lead: [79, 0, 0, 76, 0, 72, 0, 0] },
			{ chord: [62, 67, 71], bass: [43, 0, 55, 43, 0, 55, 43, 55], lead: [74, 0, 71, 0, 67, 0, 71, 74] },
		],
	},
	neon: {
		paper: "#2f7f8f", ink: "#ffd0e0", step: 0.15,
		strum: [1, 0, 0, 1, 0, 0, 1, 0], brush: [0, 1, 0, 1, 0, 1, 0, 1],
		bars: [
			{ chord: [62, 65, 69], bass: [38, 38, 0, 38, 38, 0, 38, 0], lead: [81, 0, 77, 0, 74, 0, 77, 0] },
			{ chord: [62, 65, 70], bass: [34, 34, 0, 34, 34, 0, 34, 0], lead: [82, 0, 77, 0, 74, 0, 0, 0] },
			{ chord: [60, 65, 69], bass: [41, 41, 0, 41, 41, 0, 41, 0], lead: [81, 0, 84, 0, 81, 0, 77, 0] },
			{ chord: [60, 64, 67], bass: [36, 36, 0, 36, 36, 0, 36, 0], lead: [79, 0, 76, 0, 72, 0, 76, 0] },
		],
	},
	surf: {
		paper: "#3f8f86", ink: "#ffe3b0", step: 0.15,
		strum: [0, 0, 1, 0, 0, 0, 1, 0], brush: [1, 0, 1, 1, 1, 0, 1, 0],
		bars: [
			{ chord: [64, 67, 71], bass: [40, 0, 40, 47, 40, 0, 40, 47], lead: [76, 76, 79, 0, 78, 76, 0, 71] },
			{ chord: [64, 67, 71], bass: [40, 0, 40, 47, 40, 0, 40, 47], lead: [74, 0, 71, 0, 67, 0, 0, 0] },
			{ chord: [64, 69, 72], bass: [45, 0, 45, 52, 45, 0, 45, 52], lead: [76, 76, 81, 0, 79, 76, 0, 72] },
			{ chord: [63, 66, 71], bass: [47, 0, 47, 42, 47, 0, 47, 42], lead: [78, 0, 75, 0, 71, 0, 74, 75] },
		],
	},
	rooftops: {
		paper: "#e8a03a", ink: "#5a1e1a", step: 0.115, isChip: true,
		strum: [0, 0, 1, 0, 0, 0, 1, 0], brush: [1, 0, 0, 0, 1, 0, 1, 0],
		bars: [
			{ chord: [64, 67], bass: [48, 0, 55, 0, 48, 0, 55, 0], lead: [79, 0, 76, 79, 0, 84, 0, 83] },
			{ chord: [64, 69], bass: [45, 0, 52, 0, 45, 0, 52, 0], lead: [81, 0, 76, 0, 72, 0, 76, 0] },
			{ chord: [65, 69], bass: [41, 0, 48, 0, 41, 0, 48, 0], lead: [77, 0, 81, 77, 0, 84, 0, 81] },
			{ chord: [62, 67], bass: [43, 0, 50, 0, 43, 0, 47, 0], lead: [83, 0, 79, 0, 74, 0, 79, 0] },
			{ chord: [64, 67], bass: [48, 0, 55, 0, 48, 0, 55, 0], lead: [79, 0, 76, 79, 0, 84, 0, 88] },
			{ chord: [64, 69], bass: [45, 0, 52, 0, 45, 0, 52, 0], lead: [86, 84, 0, 81, 0, 0, 76, 0] },
			{ chord: [65, 69], bass: [41, 0, 48, 0, 43, 0, 50, 0], lead: [77, 0, 81, 0, 79, 0, 83, 0] },
			{ chord: [64, 67], bass: [48, 0, 43, 0, 48, 0, 0, 0], lead: [84, 0, 79, 0, 84, 0, 0, 0] },
		],
	},
	lullaby: {
		paper: "#5a5480", ink: "#f0dcb4", step: 0.26,
		strum: [0, 0, 0, 0, 0, 0], brush: [0, 0, 0, 0, 0, 0],
		bars: [
			{ chord: [], bass: [72, 0, 0, 0, 0, 0], lead: [88, 0, 91, 96, 0, 91] },
			{ chord: [], bass: [69, 0, 0, 0, 0, 0], lead: [88, 0, 84, 81, 0, 0] },
			{ chord: [], bass: [65, 0, 0, 0, 0, 0], lead: [84, 0, 89, 93, 0, 89] },
			{ chord: [], bass: [67, 0, 0, 0, 0, 0], lead: [91, 89, 86, 84, 0, 0] },
		],
	},
} as const satisfies Record<string, Song>;

export type SongId = keyof typeof SONGS;
