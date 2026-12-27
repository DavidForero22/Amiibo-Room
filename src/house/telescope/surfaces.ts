/** What is seen on the moon and each planet, from their real maps. North is up and east is right. */
import { noise, smooth, type Color, type Vector } from "./noise";

/** Color of a point of a globe, given as a unit vector and as latitude and longitude in degrees. `light` points to the sun. */
export type Surface = (point: Vector, latitude: number, longitude: number, light: Vector) => Color;

const RADIANS = Math.PI / 180;

export const toVector = (latitude: number, longitude: number): Vector => {
	const [a, b] = [latitude * RADIANS, longitude * RADIANS];
	return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
};

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angleTo = (a: Vector, b: Vector) => Math.acos(Math.min(1, Math.max(-1, dot(a, b)))) / RADIANS;
const mix = (a: Color, b: Color, part: number): Color =>
	[a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
const lighten = ([r, g, b]: Color, by: number): Color => [r + by, g + by, b + by];

/** Round holes scattered all over, `scale` of them across the radius. How much lighter or darker they leave a point. */
export const craters = (point: Vector, scale: number, chance: number, light: Vector) => {
	const [x, y, z] = [point[0] * scale, point[1] * scale, point[2] * scale];
	// Craters are smaller than half a cell, so only the closest eight can reach
	const [baseX, baseY, baseZ] = [Math.floor(x - 0.5), Math.floor(y - 0.5), Math.floor(z - 0.5)];
	let shade = 0;
	for (let corner = 0; corner < 8; corner++) {
		const [i, j, k] = [baseX + (corner & 1), baseY + ((corner >> 1) & 1), baseZ + (corner >> 2)];
		if (noise(i + 0.5, j + 9.5, k + 3.5) > chance) continue;
		const dx = x - i - noise(i, j, k);
		const dy = y - j - noise(j, k, i);
		const dz = z - k - noise(k, i, j);
		const length = Math.hypot(dx, dy, dz);
		const far = length / (0.14 + 0.34 * noise(i + 7, j + 1, k + 5) ** 2);
		if (far > 1.3 || !length) continue;
		const facing = (dx * light[0] + dy * light[1] + dz * light[2]) / length;
		// Inside, the wall on the side of the sun is the one in the shade
		shade += far < 0.82 ? -34 * facing * far - 6 : (38 * facing + 13) * Math.max(0, 1 - Math.abs(far - 1) / 0.3);
	}
	return shade;
};

/** Bright streaks thrown out by a young crater. */
const rays = (center: Vector, reach: number, seed: number) => {
	const east: Vector = [center[2], 0, -center[0]];
	const size = Math.hypot(...east);
	const north: Vector = [
		(center[1] * east[2] - center[2] * east[1]) / size,
		(center[2] * east[0] - center[0] * east[2]) / size,
		(center[0] * east[1] - center[1] * east[0]) / size,
	];
	return (point: Vector) => {
		const far = angleTo(point, center);
		if (far > reach * 2.5) return 0;
		const around = Math.atan2(dot(point, north), dot(point, east) / size);
		const streak = smooth(0.5, 0.72, noise(Math.cos(around) * 8 + seed, Math.sin(around) * 8, far * 0.02));
		return streak * Math.exp(-far / reach);
	};
};

/** Latitude, longitude, radius in degrees and darkness. */
const SEAS = ([
	[33, -16, 18, 1], [27, 18, 12, 0.95], [8, 31, 14, 1], [17, 59, 9, 1.1], [-8, 52, 13, 0.85], [-15, 35, 7, 0.8],
	[-20, -17, 13, 0.8], [-24, -39, 7.5, 0.95], [12, -52, 22, 0.8], [30, -55, 17, 0.75], [-3, -38, 14, 0.8],
	[-10, -23, 9, 0.85], [13, 4, 8, 0.75], [57, -30, 9, 0.55], [57, 5, 9, 0.6], [56, 32, 7, 0.5], [1, -8, 9, 0.65],
	[51.5, -9, 4, 1.15], [-5, -68, 5.5, 1.2], [13, 87, 8, 0.8],
] as const).map(([latitude, longitude, radius, strength]) => ({ at: toVector(latitude, longitude), radius, strength }));

/** Latitude, longitude, radius and how far their streaks reach: Tycho, Copernicus, Kepler, Aristarchus and Proclus. */
const RAYED = ([
	[-43, -11, 4.4, 38], [9.6, -20, 4.6, 14], [8, -38, 2.4, 10], [23.7, -47, 2.2, 7], [16, 47, 1.8, 8],
] as const).map(([latitude, longitude, radius, reach], i) => {
	const at = toVector(latitude, longitude);
	return { at, radius, streaks: rays(at, reach, i * 17 + 3) };
});

export const moon: Surface = (point, _, __, light) => {
	const [x, y, z] = point;
	const rough = noise.fractal(x * 7, y * 7, z * 7, 4);
	// Ragged shores
	const wobble = (noise.fractal(x * 5 + 11, y * 5, z * 5, 4) - 0.5) * 17;
	let sea = 0;
	for (const { at, radius, strength } of SEAS) {
		if (dot(point, at) < 0.6) continue;
		sea = Math.max(sea, smooth(radius * 1.18, radius * 0.72, angleTo(point, at) + wobble * Math.min(1, radius / 9)) * strength);
	}
	let color = mix(lighten([181, 178, 171], (rough - 0.5) * 80), lighten([98, 101, 108], (rough - 0.5) * 46), Math.min(1, sea));
	const holes = craters(point, 6, 0.42, light) + craters(point, 14, 0.55, light) * 0.75 + craters(point, 34, 0.6, light) * 0.45;
	color = lighten(color, holes * (1 - sea * 0.72));
	for (const { at, radius, streaks } of RAYED) {
		const far = angleTo(point, at);
		const rim = smooth(radius * 0.55, 0, Math.abs(far - radius)) * 42 + smooth(radius, 0, far) * 24;
		color = lighten(color, rim + streaks(point) * 62);
	}
	return color;
};

const CALORIS = toVector(28, -24);
const KUIPER = toVector(-11, 31);
const kuiperRays = rays(KUIPER, 17, 41);

export const mercury: Surface = (point, _, __, light) => {
	const [x, y, z] = point;
	const patches = noise.fractal(x * 3, y * 3, z * 3, 5);
	let color = mix([112, 104, 97], [178, 165, 148], smooth(0.32, 0.7, patches));
	const basin = angleTo(point, CALORIS) + (noise.fractal(x * 9, y * 9, z * 9, 3) - 0.5) * 12;
	color = mix(color, [196, 171, 138], smooth(22, 15, basin) * 0.65);
	color = lighten(color, craters(point, 5, 0.5, light) * 0.8 + craters(point, 12, 0.7, light) * 0.75 + craters(point, 29, 0.7, light) * 0.5);
	return lighten(color, kuiperRays(point) * 65 + smooth(4, 1, angleTo(point, KUIPER)) * 45);
};

/** Thick clouds that show little: faint swirls in the shape of a sideways Y. */
export const venus: Surface = ([x, y, z]) => {
	const swirl = noise.fractal(x * 2 + y * y * 5, y * 6, z * 2, 5);
	const belt = noise.fractal(x * 3 + 9, (y + Math.abs(x) * 0.35) * 11, z * 3, 4);
	return mix(mix([238, 223, 184], [216, 188, 134], smooth(0.42, 0.68, swirl) * 0.55), [248, 239, 210], smooth(0.5, 0.75, belt) * 0.45);
};

/** Latitude, longitude, half width, half height and darkness of the markings of Mars, seen with east to the right. */
const MARKINGS = [
	[13, 70, 8, 17, 1.1], [-4, 66, 13, 8, 0.95], [-8, 42, 27, 6, 0.95], [-4, 2, 12, 7, 0.85], [-27, 34, 32, 10, 0.6],
	[-21, 105, 26, 9, 0.8], [46, -28, 17, 13, 0.85], [-12, -40, 25, 8, 0.6], [-27, -88, 10, 6, 0.8], [43, 108, 24, 8, 0.45],
] as const;

export const mars: Surface = (point, latitude, longitude, light) => {
	const [x, y, z] = point;
	const rough = noise.fractal(x * 6, y * 6, z * 6, 5);
	const warp = (noise.fractal(x * 4 + 5, y * 4, z * 4, 4) - 0.5) * 30;
	let dark = 0;
	for (const [atLatitude, atLongitude, width, height, strength] of MARKINGS) {
		const east = ((((longitude - atLongitude) % 360) + 540) % 360) - 180;
		const far = Math.hypot((east + warp) / width, (latitude - atLatitude + warp * 0.6) / height);
		dark = Math.max(dark, smooth(1.35, 0.5, far) * strength);
	}
	let color = mix(lighten([200, 112, 62], (rough - 0.5) * 70), lighten([112, 66, 52], (rough - 0.5) * 55), Math.min(1, dark));
	// Hellas, the great bright basin of the south
	color = mix(color, [226, 165, 112], smooth(1.3, 0.6, Math.hypot((longitude - 70 + warp) / 24, (latitude + 43 + warp * 0.5) / 15)));
	color = lighten(color, craters(point, 11, 0.45, light) * 0.3);
	const north = smooth(68, 73, latitude + warp * 0.35);
	const south = smooth(79, 83, -latitude + warp * 0.3);
	return mix(color, lighten([240, 236, 232], (rough - 0.5) * 40), Math.max(north, south));
};

/** Color at each latitude, from north to south. */
type Bands = readonly (readonly [latitude: number, color: Color])[];

const bandAt = (bands: Bands, latitude: number) => {
	const next = bands.findIndex(([at]) => at <= latitude);
	if (next <= 0) return bands[next < 0 ? bands.length - 1 : 0][1];
	const [[from, above], [to, below]] = [bands[next - 1], bands[next]];
	return mix(above, below, smooth(0, 1, (from - latitude) / (from - to)));
};

const JOVIAN: Bands = [
	[90, [118, 104, 96]], [56, [146, 128, 112]], [48, [190, 171, 148]], [41, [160, 132, 108]], [34, [214, 198, 170]],
	[27, [176, 140, 110]], [22, [232, 218, 192]], [18, [224, 204, 172]], [15, [156, 100, 68]], [9, [182, 128, 90]],
	[6, [240, 230, 208]], [1, [214, 192, 164]], [-4, [242, 232, 212]], [-7, [226, 208, 182]], [-10, [152, 102, 72]],
	[-14, [196, 154, 116]], [-19, [160, 114, 84]], [-24, [236, 220, 194]], [-31, [230, 214, 190]], [-36, [172, 144, 118]],
	[-44, [202, 188, 166]], [-52, [150, 132, 114]], [-90, [114, 102, 94]],
];
const RED_SPOT = { latitude: -21, longitude: 17 };

export const jupiter: Surface = ([x, y, z], latitude, longitude) => {
	const turbulence = noise.fractal(x * 5, y * 14, z * 5, 5) - 0.5;
	const east = (longitude - RED_SPOT.longitude) / 15;
	const north = (latitude - RED_SPOT.latitude) / 9.5;
	const far = Math.hypot(east, north);
	// The bands go around the storm
	const bent = latitude + turbulence * 9 + Math.sin(north * 3) * 4 * smooth(2.2, 0.9, far);
	const streaks = noise.fractal(x * 4 + 3, y * 34, z * 4, 4) - 0.5;
	let color = lighten(bandAt(JOVIAN, bent), streaks * 52);
	color = mix(color, [240, 228, 204], smooth(1.55, 1.15, far) * smooth(0.85, 1.15, far));
	if (far > 1.15) return color;
	const whirl = Math.atan2(north, east) + far * 5;
	const grain = noise.fractal(Math.cos(whirl) * far * 4, Math.sin(whirl) * far * 4, 2, 4);
	return mix(color, mix([172, 72, 50], [222, 138, 96], smooth(0.3, 0.7, grain)), smooth(1.12, 0.82, far));
};

const SATURNIAN: Bands = [
	[90, [104, 116, 124]], [72, [140, 140, 128]], [60, [176, 160, 122]], [48, [204, 180, 132]], [40, [190, 162, 118]],
	[32, [222, 198, 148]], [24, [206, 176, 126]], [16, [236, 214, 164]], [8, [228, 204, 156]], [0, [246, 228, 182]],
	[-10, [232, 208, 158]], [-18, [208, 180, 132]], [-28, [230, 206, 158]], [-42, [196, 170, 126]], [-60, [168, 152, 122]],
	[-90, [116, 118, 116]],
];

export const saturn: Surface = ([x, y, z], latitude) => {
	const turbulence = noise.fractal(x * 4, y * 16, z * 4, 4) - 0.5;
	const streaks = noise.fractal(x * 3, y * 30, z * 3, 3) - 0.5;
	return lighten(bandAt(SATURNIAN, latitude + turbulence * 4), streaks * 22);
};

export const uranus: Surface = ([x, y, z], latitude) => {
	const haze = noise.fractal(x * 2, y * 9, z * 2, 3) - 0.5;
	return lighten(mix([160, 212, 219], [196, 232, 232], smooth(30, 66, latitude)), haze * 12);
};

export const neptune: Surface = ([x, y, z], latitude, longitude) => {
	const haze = noise.fractal(x * 3, y * 13, z * 3, 4) - 0.5;
	let color = lighten(mix([92, 140, 208], [66, 106, 180], smooth(0.75, 0, Math.abs(latitude + 52) / 18)), haze * 30);
	const spot = Math.hypot((longitude + 12) / 17, (latitude + 20) / 9);
	color = mix(color, [42, 70, 138], smooth(1.15, 0.6, spot));
	// The white high clouds, one of them next to the great dark spot
	const wisp = smooth(0.5, 0.72, noise.fractal(x * 4 + 7, y * 40, z * 4, 4));
	const near = (atLatitude: number, atLongitude: number, width: number, height: number) =>
		smooth(1.2, 0.2, Math.hypot((longitude - atLongitude) / width, (latitude - atLatitude) / height));
	return mix(color, [236, 244, 255], Math.min(1, (near(-30, -8, 24, 6) + near(27, 22, 34, 4) * 0.7 + near(-54, -30, 14, 4)) * (0.45 + wisp)));
};
