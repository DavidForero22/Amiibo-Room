import { ACHIEVEMENT_IDS, ACHIEVEMENTS, placeOf, type AchievementId, type Rarity } from "../catalogue";
import { DRAWINGS, INKS } from ".";
import { star, times } from "./ink";

/** The colour of the frame and how many stars go with it. */
const RARITIES: Record<Rarity, { frame: string; stars: number }> = {
	bronze: { frame: "#d08a55", stars: 1 },
	silver: { frame: "#bcc8d4", stars: 2 },
	gold: { frame: "#f0b730", stars: 3 },
	platinum: { frame: "#9be3dc", stars: 4 },
};

/** Both have to be a multiple of GAP, so that the bites fit. */
export const STAMP = { width: 120, height: 152 };

const FONT = `font-family="'Anybody Variable', system-ui, sans-serif" font-weight="850" font-size="17"`;

/** From one bite of the edge to the next, and the radius of each. */
const GAP = 8;
const BITE = 2.7;

/** The outline of a stamp torn from its sheet. */
const EDGE = (() => {
	const side = (length: number, x: number, y: number) => {
		const line = (distance: number) => `l${x * distance} ${y * distance}`;
		const bite = `a${BITE} ${BITE} 0 0 0 ${x * 2 * BITE} ${y * 2 * BITE}`;
		return line(BITE) + times(length / GAP - 1, () => line(GAP - 2 * BITE) + bite) + line(GAP - BITE);
	};
	const { width, height } = STAMP;
	return `M0 0${side(width, 1, 0)}${side(height, 0, 1)}${side(width, -1, 0)}${side(height, 0, -1)}Z`;
})();

const numberOf = (id: AchievementId) => ACHIEVEMENT_IDS.indexOf(id) + 1;

/** The stamp of an achievement that has been won: the inside of an SVG with the size of STAMP. */
export const drawStamp = (id: AchievementId) => {
	const { k, p, a, b } = INKS[placeOf(id)];
	const { frame, stars } = RARITIES[ACHIEVEMENTS[id].rarity];
	return (
		`<path d="${EDGE}" fill="#fdf6e6"/><rect x="8" y="8" width="104" height="136" fill="${frame}"/>` +
		`<g style="--k:${k};--p:${p};--a:${a};--b:${b}" ${FONT}>` +
		`<svg x="11" y="11" width="98" height="109.76" viewBox="0 0 100 112">${DRAWINGS[id]}</svg>` +
		`<text x="12.5" y="138.2" fill="${k}">${numberOf(id)}</text>${times(stars, (i) => star(103 - i * 13, 132.6, 6.4, "k"))}</g>`
	);
};

/** One that is still to be won: not printed yet, with a padlock. */
export const drawLockedStamp = (id: AchievementId) =>
	`<path d="${EDGE}" fill="#4a3b30"/><rect x="9" y="9" width="102" height="134" fill="none" stroke="#6b5746" stroke-width="2"/>` +
	`<path d="M46 66V55a14 14 0 0 1 28 0V66" fill="none" stroke="#8a725c" stroke-width="7"/>` +
	`<rect x="37" y="64" width="46" height="35" rx="4" fill="#8a725c"/>` +
	`<circle cx="60" cy="78" r="5" fill="#4a3b30"/><path d="M58 79h4v11h-4Z" fill="#4a3b30"/>` +
	`<text x="60" y="133" text-anchor="middle" fill="#8a725c" ${FONT}>${numberOf(id)}</text>`;
