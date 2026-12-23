import type { Body } from "./bodies";

type Context = CanvasRenderingContext2D;

const FULL = Math.PI * 2;
/** Smaller than this, only its color is seen. */
const DETAIL_RADIUS = 7;
const RING_TILT = -0.35;

/** In parts of the radius: height, thickness and strength. */
const BANDS = [[-0.7, 0.16, 0.35], [-0.36, 0.2, 0.5], [0.08, 0.12, 0.3], [0.34, 0.22, 0.5], [0.72, 0.14, 0.3]] as const;
/** In parts of the radius: x, y and size. */
const MARKS = [[-0.4, -0.3, 0.24], [0.25, -0.5, 0.14], [0.35, 0.2, 0.3], [-0.2, 0.45, 0.18], [-0.65, 0.2, 0.12], [0.05, -0.05, 0.1]] as const;
/** How much the marks of each surface stretch. */
const STRETCH = { craters: [1, 1], patches: [1.7, 1], clouds: [1.7, 0.4] } as const;

const oval = (context: Context, x: number, y: number, width: number, height: number, turn = 0, from = 0, to = FULL) => {
	context.beginPath();
	context.ellipse(x, y, width, height, turn, from, to);
};

/** Paints the moon or a planet, with a radius in pixels. */
export const paintBody = (context: Context, body: Body, x: number, y: number, radius: number) => {
	context.save();
	context.translate(x, y);
	// Half of the rings goes behind
	if (body.hasRings) paintRing(context, radius, "#d8bd86", Math.PI);
	context.save();
	oval(context, 0, 0, radius, radius);
	context.clip();
	context.fillStyle = body.color;
	context.fillRect(-radius, -radius, radius * 2, radius * 2);
	if (radius > DETAIL_RADIUS) paintSurface(context, body, radius);
	paintShadow(context, radius);
	context.restore();
	if (body.hasRings) paintRing(context, radius, "#ecd6a6", 0);
	context.restore();
};

const paintRing = (context: Context, radius: number, color: string, from: number) => {
	context.strokeStyle = color;
	context.lineWidth = radius * 0.28;
	oval(context, 0, 0, radius * 1.95, radius * 0.55, RING_TILT, from - 0.03, from + Math.PI + 0.03);
	context.stroke();
};

const paintSurface = (context: Context, { surface, shade, spot, tilt = -0.2, hasIceCap }: Body, radius: number) => {
	context.save();
	context.rotate(tilt);
	context.fillStyle = shade;
	if (surface === "bands" || surface === "faintBands") {
		for (const [height, thickness, strength] of BANDS) {
			context.globalAlpha = strength * (surface === "bands" ? 1 : 0.35);
			context.fillRect(-radius * 1.2, (height - thickness / 2) * radius, radius * 2.4, thickness * radius);
		}
	} else {
		const [wide, high] = STRETCH[surface];
		context.globalAlpha = 0.4;
		for (const [x, y, size] of MARKS) {
			oval(context, x * radius, y * radius, size * radius * wide, size * radius * high);
			context.fill();
		}
	}
	context.globalAlpha = 1;
	if (spot) {
		context.fillStyle = spot;
		oval(context, radius * 0.32, radius * 0.36, radius * 0.22, radius * 0.13);
		context.fill();
	}
	if (hasIceCap) {
		context.fillStyle = "#fff3e6";
		oval(context, 0, -radius * 0.95, radius * 0.42, radius * 0.16);
		context.fill();
	}
	context.restore();
};

/** The light comes from the upper left. */
const paintShadow = (context: Context, radius: number) => {
	const shadow = context.createRadialGradient(-radius * 0.4, -radius * 0.4, radius * 0.2, -radius * 0.1, -radius * 0.1, radius * 1.25);
	shadow.addColorStop(0, "#ffffff33");
	shadow.addColorStop(0.45, "#00000000");
	shadow.addColorStop(1, "#000000cc");
	context.fillStyle = shadow;
	context.fillRect(-radius, -radius, radius * 2, radius * 2);
};
