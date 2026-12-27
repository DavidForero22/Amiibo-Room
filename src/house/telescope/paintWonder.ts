import { portraitOf } from "./portraits";
import { WONDERS, type WonderId } from "./wonders";

type Context = CanvasRenderingContext2D;

const FULL = Math.PI * 2;
/** Smaller than this, only its color is seen. */
const DETAIL_RADIUS = 7;
/** Seconds between two flashes of the first pulsar ever found. */
const PULSE = 1.337;

const glow = (context: Context, x: number, y: number, radius: number, color: string) => {
	const light = context.createRadialGradient(x, y, 0, x, y, radius);
	light.addColorStop(0, `${color}ff`);
	light.addColorStop(0.3, `${color}66`);
	light.addColorStop(1, `${color}00`);
	context.fillStyle = light;
	context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};

const disc = (context: Context, x: number, y: number, radius: number, color: string) => {
	context.fillStyle = color;
	context.beginPath();
	context.arc(x, y, radius, 0, FULL);
	context.fill();
};

/** The two cones of light of the pulsar, which sweep and flash. */
const paintBeams = (context: Context, x: number, y: number, radius: number, time: number) => {
	const sweep = 0.45 + Math.sin((time * FULL) / PULSE) * 0.24;
	const flash = 0.45 + 0.55 * Math.cos((time * Math.PI) / PULSE) ** 8;
	context.save();
	context.translate(x, y);
	context.rotate(sweep);
	context.globalCompositeOperation = "lighter";
	for (const way of [-1, 1]) {
		for (const [width, strength] of [[0.3, 0.3], [0.13, 0.5]]) {
			const light = context.createLinearGradient(0, 0, 0, way * radius * 1.5);
			light.addColorStop(0, "#cfe6ff");
			light.addColorStop(1, "#6fa8ff00");
			context.fillStyle = light;
			context.globalAlpha *= strength * flash * 1.6;
			context.beginPath();
			context.moveTo(0, 0);
			context.lineTo(-width * radius, way * radius * 1.5);
			context.lineTo(width * radius, way * radius * 1.5);
			context.fill();
			context.globalAlpha /= strength * flash * 1.6;
		}
	}
	glow(context, 0, 0, radius * 0.4 * flash, "#dbeaff");
	context.restore();
};

/** Two suns going around each other, and their planet around both. */
const paintTwoSuns = (context: Context, x: number, y: number, radius: number, time: number) => {
	const orbit = time * 0.28 + 1.1;
	const pair = time * 0.9;
	const planet = [x + Math.cos(orbit) * radius, y + Math.sin(orbit) * radius * 0.4] as const;
	const paintPlanet = () => {
		const size = radius * 0.17;
		const globe = portraitOf("twoSuns");
		if (!globe) return disc(context, ...planet, size, "#86b0bc");
		const side = size * globe.extent * 2;
		context.drawImage(globe.image, planet[0] - side / 2, planet[1] - side / 2, side, side);
	};

	context.strokeStyle = "#d9ab5855";
	context.lineWidth = 1;
	context.beginPath();
	context.ellipse(x, y, radius, radius * 0.4, 0, 0, FULL);
	context.stroke();
	if (planet[1] < y) paintPlanet();
	// The larger one, orange, and the small red one, farther out
	const suns = [[0.09, 0.23, "#ffc46a", "#fff3d0"], [-0.3, 0.12, "#ff7048", "#ffc0a0"]] as const;
	const placed = suns.map(([reach, size, color, heart]) => ({ at: [x + Math.cos(pair) * reach * radius, y + Math.sin(pair) * reach * radius * 0.4] as const, size: size * radius, color, heart }));
	for (const { at, size, color, heart } of placed.sort((a, b) => a.at[1] - b.at[1])) {
		glow(context, ...at, size * 2.6, color);
		const face = context.createRadialGradient(at[0], at[1], 0, at[0], at[1], size);
		face.addColorStop(0, heart);
		face.addColorStop(0.75, color);
		face.addColorStop(1, `${color}dd`);
		context.fillStyle = face;
		context.beginPath();
		context.arc(at[0], at[1], size, 0, FULL);
		context.fill();
	}
	if (planet[1] >= y) paintPlanet();
};

/** Paints a wonder with a radius in pixels. `time` moves those that move. */
export const paintWonder = (context: Context, id: WonderId, x: number, y: number, radius: number, time: number) => {
	const { color } = WONDERS[id];
	if (radius <= DETAIL_RADIUS) return glow(context, x, y, Math.max(4, radius * 1.6), color);
	if (id === "twoSuns") return paintTwoSuns(context, x, y, radius, time);
	const portrait = portraitOf(id);
	// Also while it is being painted
	if (!portrait) return glow(context, x, y, radius * 0.8, color);
	const side = radius * portrait.extent * 2;
	context.drawImage(portrait.image, x - side / 2, y - side / 2, side, side);
	if (id === "pulsar") paintBeams(context, x, y, radius, time);
};
