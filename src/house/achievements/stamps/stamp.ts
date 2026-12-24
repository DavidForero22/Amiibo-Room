import { ACHIEVEMENT_IDS, ACHIEVEMENTS, numberOf, placeOf, type AchievementId, type Rarity } from "../catalogue";
import { DRAWINGS, INKS } from ".";
import age from "./age.webp";
import { star, times, type Ink } from "./ink";
import specks from "./specks.webp";

/** The colour of the frame and how many stars go with it. */
export const RARITIES: Record<Rarity, { frame: string; stars: number }> = {
	bronze: { frame: "#d08a55", stars: 1 },
	silver: { frame: "#b3c3e6", stars: 2 },
	gold: { frame: "#f0b730", stars: 3 },
	platinum: { frame: "#8fded6", stars: 4 },
};

/** Both have to be a multiple of GAP, so that the bites fit. */
export const STAMP = { width: 120, height: 152 };

const FONT = `font-family="'Anybody Variable', system-ui, sans-serif" font-weight="850" font-size="17"`;

/** All the stamps already printed, in the order of their numbers. Made by `npm run stamps`: see scripts/stampSheet.mjs. */
export { default as SHEET_URL } from "./sheet.webp";

export const SHEET_COLUMNS = 14;

/** Where a stamp is on that sheet, as a background as big as the stamp. */
export const sheetPosition = (id: AchievementId) => {
	const index = ACHIEVEMENT_IDS.indexOf(id);
	const rows = Math.ceil(ACHIEVEMENT_IDS.length / SHEET_COLUMNS);
	return {
		backgroundSize: `${SHEET_COLUMNS * 100}% ${rows * 100}%`,
		backgroundPosition: `${((index % SHEET_COLUMNS) / (SHEET_COLUMNS - 1)) * 100}% ${(Math.floor(index / SHEET_COLUMNS) / (rows - 1)) * 100}%`,
	};
};

/** From one bite of the edge to the next, and the radius of each. */
const GAP = 8;
const BITE = 2.7;

/** The outline of a piece of paper torn from its sheet. Both sizes have to be a multiple of GAP. */
export const edgeOf = (width: number, height: number) => {
	const side = (length: number, x: number, y: number) => {
		const line = (distance: number) => `l${x * distance} ${y * distance}`;
		const bite = `a${BITE} ${BITE} 0 0 0 ${x * 2 * BITE} ${y * 2 * BITE}`;
		return line(BITE) + times(length / GAP - 1, () => line(GAP - 2 * BITE) + bite) + line(GAP - BITE);
	};
	return `M0 0${side(width, 1, 0)}${side(height, 0, 1)}${side(width, -1, 0)}${side(height, 0, -1)}Z`;
};
const EDGE = edgeOf(STAMP.width, STAMP.height);

/** The four ways to lay the same texture, so that two stamps side by side do not wear alike. */
const TURNS = ["", "rotate(180 60 76)", "translate(120 0) scale(-1 1)", "translate(0 152) scale(1 -1)"];

const texture = (url: string, turn: number) =>
	`<image href="${url}" width="${STAMP.width}" height="${STAMP.height}" preserveAspectRatio="none" transform="${TURNS[turn % 4]}"/>`;

/** Where the ink did not take. */
const drawSpecks = (number: number) => texture(specks, number);

/** The grain and the stains of old paper. */
const drawAge = (number: number) => texture(age, number >> 1);

/** Cuts something with the outline of a stamp. `uid` has to be different for each one on the page. */
const cut = (uid: string, content: string) =>
	`<clipPath id="${uid}-edge"><path d="${EDGE}"/></clipPath><g clip-path="url(#${uid}-edge)" style="isolation:isolate">${content}</g>`;

const MULTIPLY = "mix-blend-mode:multiply";

/** What only one of the inks prints of a drawing, a little out of its place: the rest is left white, which adds nothing. */
const plate = (uid: string, ink: Ink, color: string, x: number, y: number) => {
	const inks = (["k", "p", "a", "b"] as const).map((each) => `--${each}:${each === ink ? color : "#fff"}`).join(";");
	return `<use href="#${uid}-art" x="${11 + x}" y="${11 + y}" width="98" height="109.76" style="${inks};${MULTIPLY}"/>`;
};

/**
 * The stamp of an achievement that has been won: the inside of an SVG with the
 * size of STAMP. It looks printed on an old press, ink by ink: where they do
 * not meet, the paper shows, and where they overlap, they darken.
 */
export const drawStamp = (id: AchievementId, uid: string) => {
	const { k, a, b } = INKS[placeOf(id)];
	const { frame, stars } = RARITIES[ACHIEVEMENTS[id].rarity];
	const number = numberOf(id);
	// Which way the inks have slipped
	const x = number % 2 ? 1 : -1;
	const y = number % 3 ? 1 : -1;
	return (
		`<symbol id="${uid}-art" viewBox="0 0 100 112" ${FONT}>${DRAWINGS[id]}</symbol>` +
		cut(
			uid,
			`<rect width="${STAMP.width}" height="${STAMP.height}" fill="#faf0d8"/>` +
				`<path d="M8 8H112V144H8ZM11 11V120.76H109V11Z" fill="${frame}" style="${MULTIPLY}" transform="translate(${-0.4 * x} ${0.4 * y})"/>` +
				plate(uid, "b", b, -0.9 * x, 0.8 * y) + plate(uid, "a", a, 0.9 * x, -0.7 * y) + plate(uid, "k", k, 0, 0) +
				`<g style="--k:${k}" ${FONT}><text x="12.5" y="138.2" fill="${k}">${number}</text>` +
				`${times(stars, (i) => star(103 - i * 13, 132.6, 6.4, "k"))}</g>` +
				drawSpecks(number) + drawAge(number)
		)
	);
};

/** One that is still to be printed: only its number and its stars. Without them, its place is free. */
export const drawBlankStamp = (number: number, stars = 0) => {
	const isFree = stars === 0;
	const ink = isFree ? "#7a6540" : "#6b5636";
	const { width, height } = STAMP;
	return (
		`<path d="${EDGE}" fill="${isFree ? "#f3e8cd" : "#e6d5ae"}"/>` +
		`<rect x="9" y="9" width="${width - 18}" height="${height - 18}" fill="none" ${isFree ? `stroke="#c4ae83" stroke-width="2" stroke-dasharray="6 5"` : `stroke="#a48c62" stroke-width="1.5"`}/>` +
		`<text x="60" y="${isFree ? 88 : 84}" text-anchor="middle" fill="${ink}" ${FONT} style="font-size:34px">${number}</text>` +
		times(stars, (i) => star(60 + (i - (stars - 1) / 2) * 14, 126, 6.4, "k")).replaceAll("var(--k)", ink)
	);
};
