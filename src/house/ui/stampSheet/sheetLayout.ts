import { STAMP } from "../../achievements/stamps/stamp";

const RATIO = STAMP.height / STAMP.width;
const MAX_WIDTH = 170;
/** Smaller than this they are not told apart: better to scroll. */
const MIN_WIDTH = 52;
/** In a sheet that scrolls: about how wide they are, and the fewest in a row. */
const SCROLLED = { width: 80, columns: 5 };
const SCROLLBAR = 12;
/** What they grow to under the pointer. */
const LOOKED_AT_WIDTH = 136;

export interface Layout {
	columns: number;
	/** Of each stamp, in pixels. */
	width: number;
	doesScroll: boolean;
	/** How much they grow under the pointer. */
	zoom: number;
}

/** As big as they can be with all of them in sight. */
export const layOut = (count: number, area: { width: number; height: number }): Layout => {
	let best = { columns: 1, width: 0, doesScroll: false };
	let bestScore = 0;
	for (let columns = 1; columns <= count; columns++) {
		const rows = Math.ceil(count / columns);
		// With few of them, they do not take the whole width of a phone either
		const width = Math.min(area.width / columns, area.height / rows / RATIO, MAX_WIDTH, area.width / 3);
		// A sheet without a gap at the end is worth a little size
		const score = width * (count % columns ? 1 : 1.1);
		if (score > bestScore) {
			bestScore = score;
			best = { columns, width: Math.floor(width), doesScroll: false };
		}
	}
	if (best.width < MIN_WIDTH) {
		const width = area.width - SCROLLBAR;
		const columns = Math.min(count, Math.max(SCROLLED.columns, Math.floor(width / SCROLLED.width)));
		best = { columns, width: Math.floor(width / Math.max(columns, 1)), doesScroll: true };
	}
	return { ...best, zoom: Math.min(1.7, Math.max(1.08, LOOKED_AT_WIDTH / best.width)) };
};

/** From 0 to 1 in each direction: where a stamp grows from, so as not to leave the sheet. */
export const originOf = (index: number, count: number, columns: number) => {
	const rows = Math.ceil(count / columns);
	return {
		x: columns > 1 ? (index % columns) / (columns - 1) : 0.5,
		y: rows > 1 ? Math.floor(index / columns) / (rows - 1) : 0.5,
	};
};
