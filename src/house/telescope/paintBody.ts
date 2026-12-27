import { BODIES, type Body, type BodyId } from "./bodies";
import { globeOf } from "./globes";

type Context = CanvasRenderingContext2D;

const FULL = Math.PI * 2;
/** Smaller than this, only its color is seen. */
const DETAIL_RADIUS = 9;
/** The four great moons of Jupiter: where they are along its equator, in radii of the planet, and their color. */
const JOVIAN_MOONS = [[-3.5, "#e8d9a0"], [-2.15, "#d9d4cc"], [2.45, "#efe6d6"], [4.1, "#a89c8c"]] as const;

const disc = (context: Context, x: number, y: number, radius: number) => {
	context.beginPath();
	context.arc(x, y, radius, 0, FULL);
	context.fill();
};

/** Seen from far, a dot of light, with a stroke for rings. */
const paintDot = (context: Context, { color, hasRings }: Body, x: number, y: number, radius: number) => {
	context.fillStyle = color;
	disc(context, x, y, radius);
	if (!hasRings) return;
	context.strokeStyle = color;
	context.lineWidth = radius * 0.24;
	context.beginPath();
	context.ellipse(x, y, radius * 1.9, radius * 0.55, -0.33, 0, FULL);
	context.stroke();
};

/** Paints the moon or a planet, with a radius in pixels. */
export const paintBody = (context: Context, id: BodyId, x: number, y: number, radius: number) => {
	const globe = radius > DETAIL_RADIUS ? globeOf(id) : null;
	// Also while it is being painted
	if (!globe) return paintDot(context, BODIES[id], x, y, radius);
	const { image, extent } = globe;
	const side = radius * extent * 2;
	context.drawImage(image, x - side / 2, y - side / 2, side, side);
	if (id !== "jupiter") return;
	for (const [along, color] of JOVIAN_MOONS) {
		context.fillStyle = color;
		disc(context, x + along * radius, y + along * radius * 0.05, Math.max(1.4, radius * 0.045));
	}
};
