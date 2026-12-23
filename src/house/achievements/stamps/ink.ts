/**
 * What the stamps of the achievements are printed with. Each drawing is a string
 * of SVG on a paper of 100 × 112, made of flat shapes in only four inks, as on
 * the old ones: dark, paper and the two of its room (see INKS in index.ts).
 */

/** k: dark, p: paper, a and b: those of the room. */
export type Ink = "k" | "p" | "a" | "b";

const TURN = Math.PI * 2;
const round = (value: number) => Math.round(value * 10) / 10;
const fill = (ink: Ink) => `fill="var(--${ink})"`;

/** A point at some distance from another. The angle goes from 0 to 1, clockwise from the top. */
const around = (x: number, y: number, radius: number, angle: number) =>
	`${round(x + radius * Math.sin(angle * TURN))} ${round(y - radius * Math.cos(angle * TURN))}`;

/** The same thing several times. */
export const times = (count: number, draw: (index: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");

/* ---- Shapes ---- */

export const rect = (x: number, y: number, width: number, height: number, ink: Ink, radius = 0) =>
	`<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}"${radius ? ` rx="${radius}"` : ""} ${fill(ink)}/>`;

export const oval = (x: number, y: number, rx: number, ry: number, ink: Ink) =>
	`<ellipse cx="${round(x)}" cy="${round(y)}" rx="${rx}" ry="${ry}" ${fill(ink)}/>`;

export const disc = (x: number, y: number, radius: number, ink: Ink) => oval(x, y, radius, radius, ink);

export const shape = (path: string, ink: Ink) => `<path d="${path}" ${fill(ink)}/>`;

/** Only its line. */
export const stroke = (path: string, ink: Ink, width = 3) =>
	`<path d="${path}" fill="none" stroke="var(--${ink})" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const ring = (x: number, y: number, radius: number, ink: Ink, width = 3) =>
	`<circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="var(--${ink})" stroke-width="${width}"/>`;

/** Something drawn around 0 0, put in its place. */
export const at = (x: number, y: number, drawing: string, size = 1, turn = 0) =>
	`<g transform="translate(${round(x)} ${round(y)})${turn ? ` rotate(${turn})` : ""}${size === 1 ? "" : ` scale(${size})`}">${drawing}</g>`;

/** The other way round, as in a mirror. */
export const flipped = (x: number, drawing: string) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${drawing}</g>`;

export const word = (x: number, y: number, size: number, text: string, ink: Ink) =>
	`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${fill(ink)}>${text}</text>`;

/* ---- Backgrounds ---- */

export const paper = (ink: Ink) => rect(0, 0, 100, 112, ink);

/** Beams that open from a point, as in the sunrises of the old stamps. */
export const rays = (x: number, y: number, ink: Ink, count = 12, radius = 160, turn = 0) =>
	shape(
		times(count, (i) => `M${x} ${y}L${around(x, y, radius, (i + turn) / count)}L${around(x, y, radius, (i + turn + 0.5) / count)}Z`),
		ink
	);

export const dots = (x: number, y: number, columns: number, rows: number, gap: number, ink: Ink, radius = 1.4) =>
	times(rows, (row) => times(columns, (column) => disc(x + (column + (row % 2) / 2) * gap, y + row * gap, radius, ink)));

/** A floor of tiles seen from the front. */
export const tiles = (y: number, rows: number, size: number, ink: Ink) =>
	times(rows, (row) => times(Math.ceil(100 / size / 2) + 1, (i) => rect((i * 2 + (row % 2)) * size, y + row * size, size, size, ink)));

export const skyline = (y: number, ink: Ink, light: Ink) =>
	shape(`M0 112V${y + 8}H12V${y - 4}H26V${y + 12}H40V${y + 2}H52V${y + 14}H66V${y - 6}H80V${y + 6}H100V112Z`, ink) +
	[[4, 14], [17, 3], [17, 11], [44, 9], [71, 1], [71, 9], [88, 13]].map(([x, dy]) => rect(x, y + dy, 4, 4, light)).join("");

/* ---- Things ---- */

export const star = (x: number, y: number, radius: number, ink: Ink, points = 5, waist = 0.42) =>
	shape(
		`M${Array.from({ length: points * 2 }, (_, i) => around(x, y, i % 2 ? radius * waist : radius, i / points / 2)).join("L")}Z`,
		ink
	);

export const sparkle = (x: number, y: number, radius: number, ink: Ink) => star(x, y, radius, ink, 4, 0.28);

export const moon = (x: number, y: number, radius: number, ink: Ink) =>
	at(x, y, shape("M3 -10A10 10 0 1 0 10 4A8.5 8.5 0 0 1 3 -10Z", ink), radius / 10);

export const heart = (x: number, y: number, size: number, ink: Ink) =>
	at(x, y, shape("M0 9C-14 0 -10 -10 -4.5 -9Q-1 -8.5 0 -5Q1 -8.5 4.5 -9C10 -10 14 0 0 9Z", ink), size);

export const drop = (x: number, y: number, size: number, ink: Ink) =>
	at(x, y, shape("M0 -8C5 -1 6 1 6 4A6 6 0 0 1 -6 4C-6 1 -5 -1 0 -8Z", ink), size);

export const bolt = (x: number, y: number, size: number, ink: Ink) => at(x, y, shape("M3 -14L-9 3H-1L-4 14L9 -4H1Z", ink), size);

export const note = (x: number, y: number, size: number, ink: Ink) =>
	at(x, y, oval(-3, 8, 4.5, 3.4, ink) + stroke("M0.5 8V-9Q2 -4 8 -3", ink, 2.6), size);

export const notes = (x: number, y: number, size: number, ink: Ink) =>
	at(x, y, oval(-9, 8, 4.5, 3.4, ink) + oval(6, 5, 4.5, 3.4, ink) + stroke("M-5.5 8V-8L9.5 -11V5", ink, 2.6) + stroke("M-5.5 -6L9.5 -9", ink, 5), size);

export const cloud = (x: number, y: number, size: number, ink: Ink) =>
	at(x, y, shape("M-18 8A7 7 0 0 1 -15 -5A10 10 0 0 1 4 -8A8 8 0 0 1 16 -2A5.5 5.5 0 0 1 17 8Z", ink), size);

/** Steam that goes up from a point. */
export const steam = (x: number, y: number, height: number, ink: Ink, width = 3.5) => {
	const step = height / 4;
	return stroke(`M${x} ${y}q-6 ${-step / 2} 0 ${-step}t0 ${-step}t0 ${-step}t0 ${-step}`, ink, width);
};

export const flame = (x: number, y: number, size: number, outside: Ink, inside: Ink) =>
	at(
		x, y,
		shape("M0 0C-16 0 -17 -14 -10 -22C-9 -17 -7 -16 -5 -16C-7 -26 -1 -34 4 -38C3 -30 8 -27 9 -20C11 -21 12 -23 12 -25C18 -14 15 0 0 0Z", outside) +
			shape("M0 0C-8 0 -9 -8 -4 -13C-3 -10 -1 -10 0 -12C0 -16 1 -18 3 -20C3 -14 9 -10 7 -4C6 -1 3 0 0 0Z", inside),
		size
	);

/** Light bulb, upside up: it hangs or stands by its thread, at 0 0. */
export const bulb = (x: number, y: number, size: number, glass: Ink, thread: Ink, turn = 0) =>
	at(
		x, y,
		rect(-6, -2, 12, 13, thread, 2) + shape("M-6 10C-6 16 -16 20 -16 31A16 16 0 0 0 16 31C16 20 6 16 6 10Z", glass) +
			stroke("M-4 14L-5 28L0 24L5 28L4 14", thread, 1.8),
		size, turn
	);

export const wave = (y: number, ink: Ink, height = 4) =>
	shape(`M0 ${y}q6.25 ${-height * 2} 12.5 0${"t12.5 0".repeat(7)}V112H0Z`, ink);

export const toast = (x: number, y: number, size: number, crumb: Ink, crust: Ink, turn = 0) =>
	at(
		x, y,
		shape("M-12 -13H12A7 7 0 0 1 13 0V13A2 2 0 0 1 11 15H-11A2 2 0 0 1 -13 13V0A7 7 0 0 1 -12 -13Z", crust) +
			shape("M-11 -9H11A4 4 0 0 1 9 -2V11H-9V-2A4 4 0 0 1 -11 -9Z", crumb),
		size, turn
	);

export const parcel = (x: number, y: number, width: number, height: number, ink: Ink, tape: Ink) =>
	rect(x, y, width, height, ink, 1.5) + rect(x + width * 0.4, y, width * 0.2, height, tape) +
	rect(x + width * 0.08, y + height * 0.68, width * 0.22, height * 0.18, tape);

export const cushion = (x: number, y: number, width: number, height: number, ink: Ink, button: Ink) =>
	shape(
		`M${x - width / 2} ${y - height / 2}Q${x} ${y - height * 0.75} ${x + width / 2} ${y - height / 2}Q${x + width * 0.44} ${y} ${x + width / 2} ${y + height / 2}Q${x} ${y + height * 0.75} ${x - width / 2} ${y + height / 2}Q${x - width * 0.44} ${y} ${x - width / 2} ${y - height / 2}Z`,
		ink
	) + disc(x, y, 1.8, button);

export const record = (x: number, y: number, radius: number, ink: Ink, label: Ink) =>
	disc(x, y, radius, ink) + ring(x, y, radius * 0.82, label, 0.8) + ring(x, y, radius * 0.64, label, 0.8) +
	disc(x, y, radius * 0.38, label) + disc(x, y, radius * 0.08, ink);

export const door = (x: number, y: number, width: number, height: number, leaf: Ink, frame: Ink, knob: Ink) =>
	rect(x - width * 0.12, y - width * 0.12, width * 1.24, height + width * 0.12, frame) + rect(x, y, width, height, leaf) +
	rect(x + width * 0.18, y + height * 0.1, width * 0.64, height * 0.32, frame, 1) +
	rect(x + width * 0.18, y + height * 0.55, width * 0.64, height * 0.34, frame, 1) + disc(x + width * 0.9, y + height * 0.49, width * 0.07, knob);

/** A hand that points to the right, with the tip of its finger at 0 0. */
export const hand = (x: number, y: number, size: number, skin: Ink, sleeve: Ink, line: Ink, turn = 0) =>
	at(
		x, y,
		rect(-62, -7, 20, 28, sleeve, 2) + rect(-45, -4, 30, 23, skin, 7) + rect(-28, -4, 28, 8.5, skin, 4.2) +
			rect(-34, -11, 17, 8.5, skin, 4.2) + stroke("M-23 4.5H-16M-24 9.5H-16M-24 14.5H-17", line, 1.6),
		size, turn
	);

/* ---- Figures ---- */

export type Hat = "ears" | "crown" | "sprout" | "cap" | "chef" | "helmet" | "night" | "horns" | "bun" | "hood" | "none";

interface Look {
	body?: Ink;
	face?: Ink;
	hat?: Hat;
	/** The ink of the hat. */
	trim?: Ink;
	line?: Ink;
	/** The stand. Without it, it is the dark one. */
	base?: Ink | null;
	isAsleep?: boolean;
	hasArmsUp?: boolean;
	isScared?: boolean;
	turn?: number;
}

const HATS: Record<Hat, (ink: Ink, line: Ink) => { behind?: string; before?: string }> = {
	none: () => ({}),
	ears: (ink) => ({ behind: shape("M-9 -31L-10 -44L-1 -38ZM9 -31L10 -44L1 -38Z", ink) }),
	crown: (ink) => ({ before: shape("M-7.5 -36L-9 -46L-4 -41.5L0 -48L4 -41.5L9 -46L7.5 -36Z", ink) }),
	sprout: (ink) => ({ behind: stroke("M0 -38V-43", ink, 2) + shape("M0 -42C-2 -49 -9 -49 -10 -47C-9 -42 -4 -41 0 -42ZM0 -42C2 -49 9 -49 10 -47C9 -42 4 -41 0 -42Z", ink) }),
	cap: (ink) => ({ before: shape("M-9.5 -34A9.5 9.5 0 0 1 9.5 -34H15.5Q15.5 -31.8 12 -31.8H-9.5Z", ink) }),
	chef: (ink, line) => ({ before: shape("M-7.5 -35V-41A5.5 5.5 0 0 1 -6 -51A7 7 0 0 1 6 -51A5.5 5.5 0 0 1 7.5 -41V-35Z", ink) + stroke("M-7 -38.5H7", line, 1.2) }),
	helmet: (ink) => ({ before: ring(0, -30, 12, ink, 2.6) + stroke("M9 -39L14 -46", ink, 2) + disc(14, -47, 2.2, ink) }),
	night: (ink, line) => ({ before: shape("M-9.5 -32C-8 -42 2 -45 14 -40L17 -32C11 -37 9 -36 9.5 -32Z", ink) + disc(17, -31, 3, line) }),
	horns: (ink) => ({ behind: shape("M-6 -36C-14 -37 -14 -44 -11 -47C-10 -42 -6 -41 -2 -39ZM6 -36C14 -37 14 -44 11 -47C10 -42 6 -41 2 -39Z", ink) }),
	bun: (ink) => ({ behind: disc(0, -41, 5, ink), before: shape("M-9 -30A9 9 0 0 1 9 -30Q4 -36 -2 -36Q-7 -35 -9 -30Z", ink) }),
	hood: (ink) => ({ behind: shape("M-12 -24C-14 -40 -6 -43 3 -48C4 -43 14 -40 12 -24Z", ink) }),
};

/**
 * One of the figures, on its stand, with the middle of the stand at 0 0. It is
 * 39 tall without its hat. It is nobody in particular.
 */
export const figure = (x: number, y: number, size: number, look: Look = {}) => {
	const { body = "a", face = "p", hat = "none", trim = "b", line = "k", base = "k", isAsleep, hasArmsUp, isScared, turn } = look;
	const { behind = "", before = "" } = HATS[hat](trim, line);
	return at(
		x, y,
		(base ? oval(0, -3, 13, 3.6, base) : "") + (hasArmsUp ? stroke("M-6 -17L-15 -27M6 -17L15 -27", body, 4.6) : "") + behind +
			shape("M-9 -4C-10.5 -16 -7 -23 0 -23S10.5 -16 9 -4Z", body) + disc(0, -30, 9, face) + before +
			(isAsleep ? stroke("M-5.5 -29.5q2 2 4 0M1.5 -29.5q2 2 4 0", line, 1.5) : disc(-3.2, -30, 1.6, line) + disc(3.2, -30, 1.6, line)) +
			(isScared ? oval(0, -25.5, 1.8, 2.2, line) : ""),
		size, turn
	);
};

/** Only the face, for a crowd. */
export const head = (x: number, y: number, size: number, ink: Ink, hat: Hat = "none", trim: Ink = "b", line: Ink = "k") => {
	const { behind = "", before = "" } = HATS[hat](trim, line);
	return at(x, y, at(0, 30, behind + disc(0, -30, 9, ink) + before + disc(-3.2, -30, 1.6, line) + disc(3.2, -30, 1.6, line)), size);
};
