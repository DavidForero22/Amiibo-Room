/** Each wonder painted after its photographs, in radii from its middle. */
import { noise, smooth, type Color, type Vector } from "./noise";
import { paintPoints, prepareSprite, spriteOf, type Painting, type Shade } from "./sprites";
import { craters } from "./surfaces";
import type { WonderId } from "./wonders";

type Context = CanvasRenderingContext2D;
type Light = [number, number, number];

const FULL = Math.PI * 2;

const add = (light: Light, [r, g, b]: Color, strength: number) => {
	light[0] += r * strength;
	light[1] += g * strength;
	light[2] += b * strength;
};

const dim = (light: Light, by: number) => {
	light[0] *= 1 - by;
	light[1] *= 1 - by;
	light[2] *= 1 - by;
};

const gauss = (distance: number) => Math.exp(-distance * distance);

/** Point seen from axes turned by `angle`. */
const turned = (x: number, y: number, angle: number) =>
	[x * Math.cos(angle) + y * Math.sin(angle), -x * Math.sin(angle) + y * Math.cos(angle)] as const;

/** Smooth noise of a plane. `seed` picks another pattern. */
const grain = (x: number, y: number, seed: number, layers = 4) => noise.fractal(x, y, seed, layers);

/** Nothing may reach the sides of the image. */
const fade = (x: number, y: number, extent: number) => smooth(extent, extent * 0.72, Math.hypot(x, y));

/* ---- Galaxies ---- */

/** Andromeda: tilted disc with its dust lanes, the ring of young stars and its two companions. */
const andromeda: Shade = (x, y) => {
	const [u, flat] = turned(x, y, 0.66);
	const v = flat / 0.33;
	const r = Math.hypot(u, v);
	const around = Math.atan2(v, u);
	const clumps = grain(u * 9, v * 9, 1, 5);
	const arms = (0.5 + 0.5 * Math.cos(2 * around - Math.log(r + 0.08) * 9 + (clumps - 0.5) * 3)) ** 2;
	const light: Light = [0, 0, 0];
	add(light, [160, 176, 232], Math.exp(-r * r * 2.1) * (0.34 + 0.55 * arms) * (0.45 + 1.1 * clumps));
	// The ring where stars are born
	add(light, [150, 190, 255], gauss((r - 0.68) / 0.09) * smooth(0.45, 0.75, clumps) * 0.75);
	add(light, [255, 150, 190], gauss((r - 0.7) / 0.11) * smooth(0.66, 0.8, grain(u * 19, v * 19, 7)) * 0.9);
	// Dust, darker on the near side
	const lane = Math.max(gauss((r - 0.42 + (clumps - 0.5) * 0.14) / 0.05), gauss((r - 0.57 + (clumps - 0.5) * 0.2) / 0.045) * 0.8);
	dim(light, lane * (flat < 0 ? 0.72 : 0.34));
	add(light, [255, 226, 178], gauss(Math.hypot(u, flat * 1.7) / 0.17) * 1.05);
	add(light, [255, 250, 235], gauss(Math.hypot(u, flat * 1.4) / 0.05));
	// M32, small and round, and M110, long and faint
	add(light, [255, 228, 188], gauss(Math.hypot(x - 0.16, y + 0.29) / 0.055) * 1.1);
	const [mu, mv] = turned(x + 0.4, y - 0.46, -0.35);
	add(light, [214, 206, 226], gauss(Math.hypot(mu / 0.17, mv / 0.085)) * 0.55);
	const edge = fade(x, y, 1.3);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** The Large Magellanic Cloud: a bar, a ragged disc and the pink Tarantula. */
const magellanicCloud: Shade = (x, y) => {
	const warpX = x + (grain(x * 3, y * 3, 2) - 0.5) * 0.5;
	const warpY = y + (grain(x * 3, y * 3, 3) - 0.5) * 0.5;
	const fine = grain(x * 14, y * 14, 4, 5);
	const light: Light = [0, 0, 0];
	add(light, [140, 156, 220], gauss(Math.hypot(warpX / 0.85, warpY / 0.7)) * (0.2 + 0.6 * grain(x * 6, y * 6, 5)));
	const [bx, by] = turned(warpX + 0.04, warpY + 0.14, -0.35);
	add(light, [232, 232, 255], gauss(Math.hypot(bx / 0.52, by / 0.13)) * (0.25 + 0.95 * fine));
	// A single loose arm
	const arm = Math.hypot(warpX - 0.05, warpY + 0.05);
	add(light, [166, 190, 255], gauss((arm - 0.62) / 0.1) * smooth(-0.1, 0.5, warpY) * smooth(0.4, 0.75, fine) * 0.8);
	add(light, [206, 222, 255], smooth(0.66, 0.82, grain(x * 11, y * 11, 6)) * gauss(Math.hypot(warpX, warpY) / 0.6) * 1.3);
	add(light, [255, 120, 170], smooth(0.68, 0.84, grain(x * 9, y * 9, 8)) * gauss(Math.hypot(warpX, warpY) / 0.65) * 1.1);
	// The Tarantula, with its legs
	const [tx, ty] = [x + 0.36, y - 0.2];
	const around = Math.atan2(ty, tx);
	const legs = smooth(0.46, 0.72, grain(Math.cos(around) * 3.5, Math.sin(around) * 3.5, Math.hypot(tx, ty) * 6));
	add(light, [255, 110, 160], gauss(Math.hypot(tx, ty) / 0.2) * (0.25 + 1.2 * legs));
	add(light, [255, 236, 240], gauss(Math.hypot(tx, ty) / 0.045) * 1.2);
	const edge = fade(x, y, 1.25);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/* ---- Nebulae ---- */

/** The Orion Nebula: pink wings around a bright heart, the dark bay that bites it and the little one above. */
const orionNebula: Shade = (x, y) => {
	const wx = x + (grain(x * 2.6, y * 2.6, 11, 5) - 0.5) * 0.7;
	const wy = y + (grain(x * 2.6, y * 2.6, 12, 5) - 0.5) * 0.7;
	const gas = grain(wx * 5, wy * 5, 13, 5);
	const threads = 1 - Math.abs(grain(wx * 7, wy * 7, 14, 5) - 0.5) * 2;
	const [cx, cy] = [wx + 0.05, wy + 0.05];
	const r = Math.hypot(cx, cy);
	const light: Light = [0, 0, 0];
	// Wings that sweep down on both sides
	const wing = Math.hypot(cx * 0.75, cy + cx * cx * 0.55 + 0.05);
	add(light, [214, 72, 128], gauss(wing / 0.62) * (0.15 + 1.1 * gas * gas + threads ** 6 * 0.45));
	add(light, [132, 92, 220], gauss(Math.hypot(cx + 0.25, cy + 0.34) / 0.55) * gas * 0.65);
	add(light, [255, 150, 130], gauss(r / 0.42) * (0.25 + threads ** 3 * 0.7));
	add(light, [120, 232, 206], gauss(Math.hypot(cx - 0.02, cy - 0.03) / 0.27) * (0.35 + 0.8 * gas));
	add(light, [255, 244, 224], gauss(Math.hypot(cx, cy - 0.02) / 0.13) * 1.1);
	// M43, the comma of gas above
	add(light, [236, 120, 150], gauss(Math.hypot(wx + 0.1, wy - 0.56) / 0.17) * (0.4 + gas));
	// The Fish's Mouth and the lane of dust between both
	const [bx, by] = turned(wx + 0.3, wy - 0.2, -0.55);
	dim(light, gauss(Math.hypot(bx / 0.36, by / 0.12)) * 0.88);
	dim(light, gauss((wy - 0.36 - wx * 0.12) / 0.08) * gauss((wx + 0.1) / 0.5) * 0.75);
	const edge = fade(x, y, 1.35);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** The Helix: two coils of red gas around a blue hollow, full of knots like comets. */
const helix: Shade = (x, y) => {
	const [u, v] = turned(x, y, -0.5);
	const around = Math.atan2(v / 0.84, u);
	const ragged = (grain(x * 6, y * 6, 21, 5) - 0.5) * 0.16;
	const r = Math.hypot(u, v / 0.84) + ragged;
	const streaks = grain(Math.cos(around) * 22, Math.sin(around) * 22, r * 5, 3);
	const light: Light = [0, 0, 0];
	add(light, [66, 186, 204], smooth(0.62, 0.22, r) * (0.42 + 0.25 * grain(x * 9, y * 9, 22)));
	add(light, [70, 116, 210], gauss(r / 0.3) * 0.4);
	add(light, [236, 190, 110], gauss((r - 0.56) / 0.1) * (0.5 + streaks * 0.6));
	add(light, [226, 82, 62], gauss((r - 0.7) / 0.14) * (0.35 + streaks * 0.8));
	// The second coil, off center
	add(light, [232, 104, 70], gauss((Math.hypot(u + 0.2, (v - 0.1) / 0.8) + ragged - 0.82) / 0.09) * smooth(-0.2, 0.5, -u) * 0.6);
	add(light, [214, 90, 90], gauss((Math.hypot(u - 0.18, (v + 0.08) / 0.8) + ragged - 0.86) / 0.09) * smooth(-0.2, 0.5, u) * 0.5);
	// Knots on the inner edge, their tails pointing out
	const knots = smooth(0.62, 0.8, grain(Math.cos(around) * 46, Math.sin(around) * 46, r * 9, 2));
	add(light, [255, 214, 170], knots * gauss((r - 0.47) / 0.07) * 0.9);
	const edge = fade(x, y, 1.25);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** The Butterfly: two wings of gas thrown from a star hidden behind its belt of dust. */
const butterfly: Shade = (x, y) => {
	const [u, v] = turned(x, y, -0.16);
	const out = Math.abs(u);
	const r = Math.hypot(u, v);
	const around = Math.atan2(v, out);
	const side = u < 0 ? 0 : 5;
	const rough = grain(around * 5 + side, r * 4, 31, 5);
	const fibres = grain(around * 17 + side, r * 2.4, 32, 4);
	const opening = 0.34 + 0.5 * smooth(0, 0.55, r) + (rough - 0.5) * 0.55;
	const wing = smooth(opening + 0.16, opening - 0.16, Math.abs(around + (u < 0 ? -0.1 : 0.12))) * smooth(1.12, 0.6, r + (rough - 0.5) * 0.6);
	const light: Light = [0, 0, 0];
	add(light, [255, 236, 208], wing * gauss(r / 0.34) * (0.6 + fibres * 0.6));
	add(light, [234, 96, 74], wing * gauss((r - 0.45) / 0.3) * (0.3 + 1.2 * fibres * fibres));
	add(light, [172, 92, 188], wing * gauss((r - 0.8) / 0.24) * (0.25 + fibres));
	// Bright rims
	add(light, [255, 208, 168], gauss((Math.abs(around) - opening) / 0.09) * smooth(1, 0.3, r) * smooth(0.08, 0.3, r) * rough * 0.9);
	// The belt of dust across the middle
	const belt = gauss((u - v * 0.16 + (rough - 0.5) * 0.06) / 0.07) * smooth(0.6, 0.28, Math.abs(v));
	dim(light, belt * 0.93);
	add(light, [190, 214, 255], gauss(Math.hypot(u - 0.03, v - 0.03) / 0.028) * 0.9);
	const edge = fade(x, y, 1.25);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** The Pleiades: the stars where they are, east to the left, in their blue veil. */
const SISTERS = ([
	[3.791, 24.105, 2.9], [3.819, 24.053, 3.6], [3.748, 24.113, 3.7], [3.763, 24.368, 3.9], [3.772, 23.948, 4.2],
	[3.753, 24.467, 4.3], [3.82, 24.137, 5.1], [3.746, 24.29, 5.4], [3.765, 24.555, 5.8],
] as const).map(([hours, declination, magnitude]) => ({
	x: (-(hours - 3.783) * 15 * 0.913) / 1.1,
	y: (declination - 24.2) / 1.1,
	magnitude,
}));

const pleiadesVeil: Shade = (x, y) => {
	// Streaked, all in the same slant
	const [u, v] = turned(x, y, 0.75);
	const streaks = grain(u * 2.5, v * 11, 41, 5);
	const cloud = grain(x * 3.5, y * 3.5, 42, 5);
	const light: Light = [0, 0, 0];
	for (const star of SISTERS) {
		if (star.magnitude > 4.5) continue;
		const far = Math.hypot(x - star.x, y - star.y);
		add(light, [96, 142, 244], gauss(far / (0.46 - star.magnitude * 0.045)) * (0.3 + streaks * streaks * 0.8) * (0.3 + cloud * cloud * 1.6));
	}
	// The thickest of it hangs under Merope
	const [mx, my] = turned(x - SISTERS[4].x - 0.02, y - SISTERS[4].y + 0.14, 1.15);
	add(light, [120, 164, 255], gauss(Math.hypot(mx / 0.3, my / 0.17)) * streaks * streaks * 1.7);
	const edge = fade(x, y, 1.3);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/* ---- Strange stars ---- */

/** The photograph of M87*: a ring of fire, brighter below, around the shadow. Its jet leaves far to the upper right. */
const blackHole: Shade = (x, y) => {
	const r = Math.hypot(x, y);
	const around = Math.atan2(y, x);
	const lumps = grain(x * 3.2, y * 3.2, 51);
	const below = 0.5 + 0.5 * Math.cos(around + 1.9);
	const heat = gauss((r - 0.5 - (lumps - 0.5) * 0.06) / 0.15) * (0.3 + 0.95 * below ** 1.6 + (lumps - 0.5) * 0.55);
	const haze = gauss((r - 0.55) / 0.36) * 0.2;
	// The colors the telescope gave it: from dark red to pale yellow
	const hot = heat + haze;
	const light: Light = [Math.min(255, hot * 340), Math.max(0, hot - 0.22) * 235, Math.max(0, hot - 0.72) * 330];
	const [ju, jv] = turned(x, y, 0.42);
	const knots = 0.5 + grain(ju * 9, jv * 9, 52);
	add(light, [150, 188, 255], gauss(jv / (0.03 + ju * 0.03)) * smooth(0.75, 0.95, ju) * smooth(1.7, 1.1, ju) * knots * 0.55);
	const edge = fade(x, y, 1.75);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** Gas so hot that it goes from dark red to nearly white. */
const fire = (hot: number): Light => [Math.min(255, hot * 330), Math.max(0, hot - 0.2) * 225, Math.max(0, hot - 0.62) * 330];

/**
 * The quasar TON 618, as quasars are imagined: the shadow of its black hole, the
 * disc that feeds it seen almost edge on, the far side of that disc bent over
 * and under the shadow by gravity, a jet from each pole and the dust around.
 */
const quasar: Shade = (x, y) => {
	const [u, v] = turned(x, y, -0.06);
	const r = Math.hypot(u, v);
	const around = Math.atan2(v, u);
	const [cos, sin] = [Math.cos(around), Math.sin(around)];
	const SHADOW = 0.38;
	const light: Light = [0, 0, 0];

	// Dust and the stars caught in it
	const cloud = smooth(1.2, 0.3, Math.hypot(u / 1.75, v / 1.4) + (grain(u * 2.2, v * 2.2, 71) - 0.5) * 0.9);
	add(light, [104, 68, 50], cloud * (0.15 + 0.85 * grain(u * 5, v * 5, 72)) * 0.7);
	add(light, [255, 180, 112], cloud * smooth(0.74, 0.86, grain(u * 34, v * 34, 73, 2)) * 0.9);
	// Space itself, bent in faint circles
	for (const reach of [1.12, 1.4, 1.72]) {
		add(light, [128, 150, 214], gauss((r - reach) / 0.01) * (0.03 + 0.2 * grain(cos * 2 + reach * 9, sin * 2, 79)));
	}
	// The jets: a white thread in a blue spray that opens as it goes
	const far = Math.abs(v);
	const jet = smooth(0.3, 0.6, far) * smooth(2.36, 0.9, far);
	if (jet > 0) {
		const strands = grain(u * 20 / (0.6 + far), v * 3.4, 74);
		add(light, [70, 108, 255], gauss(u / (0.05 + far * 0.11)) * (0.1 + 1.6 * strands * strands) * jet * 0.85);
		add(light, [232, 242, 255], gauss(u / (0.016 + far * 0.012)) * jet * 1.15);
		for (const seed of [75, 76]) {
			const stray = (grain(v * 2.6, seed * 0.37, seed, 2) - 0.5) * 0.4 * far;
			add(light, [130, 172, 255], gauss((u - stray) / 0.022) * jet * 0.4);
		}
	}
	// The far side of the disc, bent by gravity: wide over the shadow and thinner under it
	for (const [side, outer, strength] of [[1, 0.9, 1], [-1, 0.68, 0.75]]) {
		const bent = Math.hypot(u / (1 + 0.7 * gauss(v / 0.24)), v);
		const band = smooth(SHADOW, SHADOW + 0.05, r) * smooth(outer, SHADOW + 0.06, bent) * smooth(-0.14, 0.14, v * side);
		if (band <= 0) continue;
		const streaks = grain(bent * 34 + cos * 1.4, sin * 1.4, 77 + side);
		add(light, fire(band * (0.16 + 2 * streaks * streaks) * strength), 1);
	}
	add(light, [210, 112, 52], gauss((r - 1.0) / 0.018) * 0.22);
	// The shadow, which nothing leaves, and the thin ring of light around it
	const shadow = smooth(SHADOW + 0.012, SHADOW - 0.012, r);
	dim(light, shadow);
	add(light, [255, 232, 170], gauss((r - SHADOW * 1.05) / 0.016) * (0.85 + 0.3 * grain(cos * 5, sin * 5, 80)));
	// The disc: its near side passes in front of the shadow, and the far one behind
	const down = (v + 0.16) / 0.25;
	const along = Math.hypot(u, down);
	const turn = Math.atan2(down, u);
	const ragged = along + (grain(u * 3, down * 3, 81) - 0.5) * 0.4;
	const disc = smooth(0.4, 0.56, along) * smooth(1.65, 0.55, ragged) * (down < 0 ? 1 : smooth(SHADOW, SHADOW * 1.3, r));
	if (disc > 0) {
		const spiral = turn + along * 2.6;
		const streaks = grain(along * 22 + Math.cos(spiral) * 1.5, Math.sin(spiral) * 1.5, 82, 5);
		dim(light, disc * 0.6);
		add(light, fire(disc * (0.12 + 2.2 * streaks * streaks) * (1.4 - along * 0.45)), 1);
	}

	const edge = fade(x, y, 2.4);
	// What hides the stars behind has to cover them as well as shine
	const alpha = Math.max(shadow, Math.min(1, Math.max(...light) / 255)) * edge;
	if (alpha <= 0) return [0, 0, 0, 0];
	const by = edge / alpha;
	return [light[0] * by, light[1] * by, light[2] * by, alpha];
};

/** The neutron star and its magnetic field. Its beams are painted as they turn. */
const pulsar: Shade = (x, y) => {
	const [u, v] = turned(x, y, -0.45);
	const r = Math.hypot(u, v);
	const light: Light = [0, 0, 0];
	// Field lines of a magnet: the distance to the middle goes with the square of the cosine of the latitude
	const cos = Math.abs(u) / (r || 1);
	const shell = r / (cos * cos || 1e-6);
	for (const reach of [0.34, 0.6, 0.95]) add(light, [118, 150, 255], gauss((shell - reach) / (0.012 + reach * 0.018)) * 0.55 * smooth(1.2, 0.4, r));
	add(light, [120, 164, 255], gauss(r / 0.34) * 0.55);
	add(light, [226, 240, 255], gauss(r / 0.11) * 1.1);
	add(light, [255, 255, 255], smooth(0.09, 0.06, r));
	const edge = fade(x, y, 1.3);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** Supernova 1987A as Hubble sees it: the necklace of bright knots, two faint rings and the remains in the middle. */
const BEADS = Array.from({ length: 24 }, (_, i) => ({
	angle: (i / 24) * FULL + (noise(i, 3, 61) - 0.5) * 0.16,
	strength: 0.35 + noise(i, 7, 61) * 0.95,
}));

const supernova: Shade = (x, y) => {
	const [u, v] = turned(x, y, -0.12);
	const light: Light = [0, 0, 0];
	const ringAt = (cx: number, cy: number, rx: number, ry: number) => (Math.hypot((u - cx) / rx, (v - cy) / ry) - 1) * ry;
	const patchy = 0.45 + grain(x * 7, y * 7, 62);
	add(light, [222, 96, 82], gauss(ringAt(-0.1, 0.42, 0.86, 0.56) / 0.022) * patchy * 0.6);
	add(light, [222, 96, 82], gauss(ringAt(0.12, -0.44, 0.9, 0.58) / 0.022) * patchy * 0.6);
	add(light, [255, 150, 110], gauss(ringAt(0, 0, 0.56, 0.38) / 0.04) * 0.55);
	for (const { angle, strength } of BEADS) {
		const far = Math.hypot(u - Math.cos(angle) * 0.56, v - Math.sin(angle) * 0.38);
		if (far > 0.25) continue;
		add(light, [255, 176, 140], gauss(far / 0.075) * strength * 0.6);
		add(light, [255, 244, 214], gauss(far / 0.034) * strength);
	}
	// The star that blew up, torn in two clumps
	const clot = 0.5 + grain(x * 13, y * 13, 63);
	add(light, [236, 120, 150], gauss(Math.hypot((u - 0.01) / 0.09, (v - 0.07) / 0.1)) * clot * 0.95);
	add(light, [200, 120, 190], gauss(Math.hypot((u + 0.02) / 0.1, (v + 0.08) / 0.09)) * clot * 0.8);
	for (const [sx, sy, brightness] of [[-1.02, -0.2, 1], [0.92, 0.66, 0.85]]) {
		add(light, [176, 200, 255], gauss(Math.hypot(x - sx, y - sy) / 0.07) * brightness);
		add(light, [255, 255, 255], gauss(Math.hypot(x - sx, y - sy) / 0.03) * brightness);
	}
	const edge = fade(x, y, 1.3);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/* ---- Small worlds ---- */

/** 3I/ATLAS: a teardrop of green-white gas. The stars behind are smeared, as the telescope follows the comet. */
const interstellarComet: Shade = (x, y) => {
	const [u, v] = turned(x, y, -0.55);
	const r = Math.hypot(u, v);
	const light: Light = [0, 0, 0];
	const back = Math.max(0, -u);
	const wisps = 0.5 + grain(u * 3, v * 13, 71);
	add(light, [150, 220, 196], gauss(v / (0.12 + back * 0.28)) * Math.exp(-back * 2.1) * smooth(0.12, -0.12, u) * wisps * 0.7);
	add(light, [140, 232, 188], gauss(Math.hypot(u / (u > 0 ? 0.24 : 0.42), v / 0.26)) * 0.8);
	add(light, [224, 255, 240], gauss(r / 0.09) * 1.1);
	add(light, [255, 255, 255], gauss(r / 0.035));
	// Toward the sun it throws a thin jet
	add(light, [190, 240, 224], gauss(v / 0.035) * smooth(0, 0.08, u) * Math.exp(-u * 5) * 0.55);
	for (const [sx, sy, length] of [[-0.55, 0.72, 0.2], [0.62, 0.5, 0.16], [0.35, -0.75, 0.24], [-0.85, -0.3, 0.14], [0.9, -0.15, 0.12]]) {
		const [au, av] = turned(x - sx, y - sy, 0.2);
		add(light, [220, 228, 255], gauss(av / 0.012) * smooth(length / 2 + 0.03, length / 2, Math.abs(au)) * 0.6);
	}
	const edge = fade(x, y, 1.45);
	return [light[0] * edge, light[1] * edge, light[2] * edge];
};

/** Two lumps and a neck between them: distance from a point to the surface of Kleopatra, in its own axes. */
const toBone = (x: number, y: number, z: number) => {
	const lobe = (cx: number, cy: number) => (Math.hypot((x - cx) / 1.12, y - cy, z / 0.92) - 0.36) * 0.92;
	const along = Math.max(-0.56, Math.min(0.56, x));
	const neck = Math.hypot(x - along, y, z) - 0.17;
	const join = (a: number, b: number) => {
		const h = Math.max(0, 0.2 - Math.abs(a - b)) / 0.2;
		return Math.min(a, b) - h * h * 0.05;
	};
	return join(join(lobe(-0.6, -0.03), lobe(0.6, 0.04)), neck);
};

const SUNLIGHT: Vector = [-0.55, 0.52, 0.65];

/** Asteroid Kleopatra, solid and lit, with its two little moons. */
const kleopatra: Shade = (x, y) => {
	for (const [mx, my, radius] of [[1.12, 0.55, 0.07], [-1.02, -0.66, 0.055]]) {
		const far = Math.hypot(x - mx, y - my) / radius;
		if (far >= 1) continue;
		const z = Math.sqrt(1 - far * far);
		const lit = 0.12 + Math.max(0, ((x - mx) * SUNLIGHT[0] + (y - my) * SUNLIGHT[1]) / radius + z * SUNLIGHT[2]);
		return [168 * lit, 154 * lit, 140 * lit, smooth(1, 0.82, far)];
	}
	const [u, v] = turned(x, y, 0.3);
	let z = 0.75;
	let gap = 1;
	for (let step = 0; step < 48 && z > -0.6 && gap > 0.004; step++) {
		gap = toBone(u, v, z) + (noise(u * 9, v * 9, z * 9) - 0.5) * 0.05;
		z -= Math.max(0.004, gap * 0.8);
	}
	// Outside, but the closest misses soften the edge
	if (gap > 0.012) return [0, 0, 0, 0];
	const e = 0.012;
	const bumpy = (a: number, b: number, c: number) => toBone(a, b, c) + (noise.fractal(a * 8, b * 8, c * 8, 3) - 0.5) * 0.11;
	const nx = bumpy(u + e, v, z) - bumpy(u - e, v, z);
	const ny = bumpy(u, v + e, z) - bumpy(u, v - e, z);
	const nz = bumpy(u, v, z + e) - bumpy(u, v, z - e);
	const length = Math.hypot(nx, ny, nz) || 1;
	const [lx, ly] = turned(SUNLIGHT[0], SUNLIGHT[1], 0.3);
	const facing = (nx * lx + ny * ly + nz * SUNLIGHT[2]) / length;
	const holes = craters([u, v, z], 5.5, 0.6, [lx, ly, SUNLIGHT[2]]);
	const rock = (noise.fractal(u * 6, v * 6, z * 6, 4) - 0.5) * 70 + holes * 0.9;
	const lit = 0.09 + 1.05 * Math.max(0, facing);
	return [(158 + rock) * lit, (140 + rock) * lit, (124 + rock) * lit, smooth(0.012, 0, gap)];
};

/** Kepler-16b, a cold giant the size of Saturn. Its two suns are painted as they go around. */
const giant: Shade = (x, y) => {
	const out = Math.hypot(x, y);
	if (out >= 1.02) return [0, 0, 0, 0];
	const z = Math.sqrt(Math.max(0, 1 - out * out));
	const latitude = y * 0.96 + x * 0.14;
	const curl = grain(x * 3, y * 9, 81, 5);
	const band = 0.5 + 0.5 * Math.sin(latitude * 15 + (curl - 0.5) * 7);
	const lit = 0.07 + Math.max(0, -0.55 * x + 0.3 * y + 0.78 * z) ** 0.8 * 1.05;
	const warm = Math.max(0, -0.6 * x + 0.3 * y + 0.2) * 0.25;
	return [(88 + band * 92 + warm * 90) * lit, (132 + band * 70 + warm * 40) * lit, (158 + band * 44) * lit, smooth(1.02, 0.97, out)];
};

/* ---- What is drawn with strokes ---- */

/** Brighter points over a portrait. */
const spark = (context: Context, x: number, y: number, radius: number, color: string) => {
	const halo = context.createRadialGradient(x, y, 0, x, y, radius * 6);
	halo.addColorStop(0, `${color}99`);
	halo.addColorStop(1, `${color}00`);
	context.fillStyle = halo;
	context.fillRect(x - radius * 6, y - radius * 6, radius * 12, radius * 12);
	context.fillStyle = "#ffffff";
	context.beginPath();
	context.arc(x, y, radius, 0, FULL);
	context.fill();
	context.fillStyle = `${color}66`;
	context.fillRect(x - radius * 7, y - radius * 0.14, radius * 14, radius * 0.28);
	context.fillRect(x - radius * 0.14, y - radius * 7, radius * 0.28, radius * 14);
};

/** Young stars inside some of them, in radii, up being positive: place, size and color. */
const SPARKS: Partial<Record<WonderId, readonly (readonly [number, number, number, string])[]>> = {
	orionNebula: [
		[-0.09, 0, 0.017, "#cfe0ff"], [-0.04, 0.015, 0.012, "#cfe0ff"], [-0.02, -0.045, 0.024, "#e4eeff"], [-0.075, -0.065, 0.011, "#cfe0ff"],
		[0.25, -0.3, 0.012, "#cfe0ff"], [0.31, -0.37, 0.01, "#cfe0ff"], [-0.11, 0.55, 0.016, "#ffe2c0"], [0.52, 0.3, 0.008, "#ffffff"],
	],
	pleiades: SISTERS.map(({ x, y, magnitude }) => [x, y, 0.042 - (magnitude - 2.9) * 0.0085, "#a8c6ff"] as const),
};

/** Voyager 1: the great white dish, the box with the golden record and its long arms. */
function* paintVoyager(detail: number): Painting {
	const extent = 1.3;
	const image = document.createElement("canvas");
	image.width = image.height = Math.ceil(extent * detail * 2);
	const context = image.getContext("2d")!;
	yield;
	context.translate(image.width / 2, image.height / 2);
	context.scale(detail / 100, detail / 100);
	context.rotate(-0.22);
	context.lineCap = "round";
	context.lineJoin = "round";

	const stroke = (color: string, width: number, ...points: (readonly [number, number])[]) => {
		context.strokeStyle = color;
		context.lineWidth = width;
		context.beginPath();
		points.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
		context.stroke();
	};
	const metal = (x: number, y: number, width: number, height: number, from: string, to: string) => {
		const shine = context.createLinearGradient(x, y, x + width, y + height);
		shine.addColorStop(0, from);
		shine.addColorStop(1, to);
		context.fillStyle = shine;
		context.fillRect(x, y, width, height);
	};
	/** A lattice between two points, as the arms are built. */
	const truss = (from: readonly [number, number], to: readonly [number, number], wide: number) => {
		const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
		const length = Math.hypot(dx, dy);
		const side = [(-dy / length) * wide, (dx / length) * wide];
		const at = (part: number, way: number): [number, number] => [from[0] + dx * part + side[0] * way, from[1] + dy * part + side[1] * way];
		stroke("#9aa1b8", 0.7, at(0, 1), at(1, 0.3));
		stroke("#9aa1b8", 0.7, at(0, -1), at(1, -0.3));
		const steps = Math.round(length / 7);
		stroke("#767d96", 0.45, ...Array.from({ length: steps + 1 }, (_, i) => at(i / steps, (i % 2 ? 1 : -1) * (1 - (0.7 * i) / steps))));
	};

	// The magnetometer arm, the longest, and the two thin antennas
	truss([8, 26], [118, 62], 3.6);
	for (const at of [0.62, 1]) metal(8 + 110 * at - 3, 26 + 36 * at - 3, 6, 6, "#e8ebf4", "#6f7690");
	stroke("#c3c9da", 0.6, [-6, 40], [-62, 116]);
	stroke("#c3c9da", 0.6, [6, 40], [44, 120]);
	// The arm of the generators, with its three finned drums
	truss([-18, 24], [-62, 52], 3);
	context.save();
	context.translate(-62, 52);
	context.rotate(-0.57);
	for (let i = 0; i < 3; i++) {
		metal(-19 - i * 19, -8, 17, 16, "#6b6f80", "#1f222e");
		for (let fin = 0; fin < 6; fin++) stroke("#8d93a8", 0.8, [-18 - i * 19 + fin * 3, -10], [-18 - i * 19 + fin * 3, 10]);
	}
	context.restore();
	// The arm with the cameras
	truss([20, 14], [82, -12], 3);
	metal(78, -26, 24, 19, "#eceff6", "#7b829c");
	context.fillStyle = "#141826";
	for (const [x, y, radius] of [[84, -30, 5.5], [97, -28, 3.6]]) {
		context.beginPath();
		context.arc(x, y, radius, 0, FULL);
		context.fill();
		stroke("#aab0c4", 1.6, [x, y + radius], [x, -24]);
	}

	// The box with ten sides, and the golden record
	context.fillStyle = "#3b3a42";
	context.beginPath();
	context.moveTo(-24, 14);
	for (const [x, y] of [[24, 14], [27, 30], [18, 42], [-18, 42], [-27, 30]]) context.lineTo(x, y);
	context.fill();
	for (let i = -3; i <= 3; i++) metal(i * 7 - 3, 16, 6, 10, "#c9a35a", "#5d451c");
	const gold = context.createRadialGradient(-3, 29, 1, 0, 32, 10);
	gold.addColorStop(0, "#fff0b0");
	gold.addColorStop(0.55, "#e0b044");
	gold.addColorStop(1, "#8a6220");
	context.fillStyle = gold;
	context.beginPath();
	context.arc(0, 32, 9.5, 0, FULL);
	context.fill();
	context.strokeStyle = "#8d642899";
	context.lineWidth = 0.35;
	for (const radius of [3, 4.6, 6.2, 7.8]) {
		context.beginPath();
		context.arc(0, 32, radius, 0, FULL);
		context.stroke();
	}
	context.fillStyle = "#5d451c";
	context.beginPath();
	context.arc(0, 32, 1.2, 0, FULL);
	context.fill();
	yield;

	// The dish, seen from the front and a little from below
	const bowl = context.createRadialGradient(-20, -34, 4, 0, -20, 66);
	bowl.addColorStop(0, "#ffffff");
	bowl.addColorStop(0.55, "#dfe3ee");
	bowl.addColorStop(1, "#7d849e");
	context.fillStyle = bowl;
	context.beginPath();
	context.ellipse(0, -18, 62, 37, 0, 0, FULL);
	context.fill();
	context.strokeStyle = "#f6f8ff";
	context.lineWidth = 2.2;
	context.stroke();
	context.strokeStyle = "#8a91aa88";
	context.lineWidth = 0.7;
	for (const part of [0.36, 0.68]) {
		context.beginPath();
		context.ellipse(0, -18 + (1 - part) * 4, 62 * part, 37 * part, 0, 0, FULL);
		context.stroke();
	}
	for (let i = 0; i < 16; i++) {
		const angle = (i / 16) * FULL;
		stroke("#8a91aa55", 0.5, [0, -14], [Math.cos(angle) * 61, -18 + Math.sin(angle) * 36]);
	}
	// The small mirror, held by three rods
	for (const [x, y] of [[-44, -44], [44, -44], [0, 19]]) stroke("#5d6480", 1.3, [x, y], [0, -40]);
	const mirror = context.createRadialGradient(-3, -43, 1, 0, -40, 10);
	mirror.addColorStop(0, "#ffffff");
	mirror.addColorStop(1, "#8d93ab");
	context.fillStyle = mirror;
	context.beginPath();
	context.ellipse(0, -40, 9.5, 6.5, 0, 0, FULL);
	context.fill();

	return { image, extent };
}

/* ---- The queue ---- */

/** Pixels per radius, half the side of the image in radii and how each point is colored. */
const PORTRAITS: Record<Exclude<WonderId, "voyager">, readonly [detail: number, extent: number, shade: Shade]> = {
	andromeda: [200, 1.3, andromeda],
	magellanicCloud: [180, 1.25, magellanicCloud],
	orionNebula: [180, 1.35, orionNebula],
	helix: [150, 1.25, helix],
	butterfly: [150, 1.25, butterfly],
	pleiades: [160, 1.3, pleiadesVeil],
	blackHole: [120, 1.75, blackHole],
	ton618: [110, 2.4, quasar],
	pulsar: [120, 1.3, pulsar],
	supernova: [150, 1.3, supernova],
	interstellarComet: [130, 1.45, interstellarComet],
	kleopatra: [130, 1.3, kleopatra],
	twoSuns: [96, 1.03, giant],
};

function* paint(id: WonderId): Painting {
	if (id === "voyager") return yield* paintVoyager(170);
	const [detail, extent, shade] = PORTRAITS[id];
	const sprite = yield* paintPoints(detail, extent, shade);
	const context = sprite.image.getContext("2d")!;
	context.translate(sprite.image.width / 2, sprite.image.height / 2);
	context.scale(detail, detail);
	for (const [x, y, radius, color] of SPARKS[id] ?? []) spark(context, x, -y, radius, color);
	return sprite;
}

/** Asks for wonders to be painted ahead of time. */
export const preparePortraits = (ids: readonly WonderId[]) => {
	for (const id of ids) prepareSprite(id, () => paint(id));
};

/** The wonder once it is painted. */
export const portraitOf = (id: WonderId) => spriteOf(id, () => paint(id));
