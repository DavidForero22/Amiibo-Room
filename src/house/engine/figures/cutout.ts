import { traceContour } from "./contour";

/**
 * Turns a photo into the measures of its acrylic stand. Pure arithmetic over
 * pixels: it runs in a worker, and has no idea of 3D.
 */

/** Raise it when the result changes, so saved cutouts are made again. */
export const CUTOUT_VERSION = 1;

/** Longest side of the copy that is analysed. */
const ANALYSIS_SIZE = 128;
const PADDING = 9;
/** Clear acrylic around the photo, in analysed pixels. */
const BORDER = 5;
const SOLID_ALPHA = 110;

/** Room units. The photo stands on top of the foot. */
const MAX_HEIGHT = 1.36;
const MAX_WIDTH = 1.3;
export const FOOT_HEIGHT = 0.05;

export interface Cutout {
	/** Edge of the acrylic plate, as x, y, x, y… */
	outline: number[];
	/** Where the photo goes. */
	photo: { left: number; bottom: number; width: number; height: number };
	/** Radius of the round foot. */
	foot: number;
	height: number;
	/** Half of the widest part. */
	halfWidth: number;
}

/** Size and position of the padded copy to analyse, for a photo of this size. */
export const analysisLayout = (photoWidth: number, photoHeight: number) => {
	const scale = ANALYSIS_SIZE / Math.max(photoWidth, photoHeight);
	const width = photoWidth * scale;
	const height = photoHeight * scale;
	return {
		canvasWidth: Math.round(width) + PADDING * 2,
		canvasHeight: Math.round(height) + PADDING * 2,
		x: PADDING,
		y: PADDING,
		width,
		height,
	};
};

/** @param pixels RGBA of the canvas described by `analysisLayout`. */
export const measureCutout = (
	pixels: Uint8ClampedArray,
	layout: ReturnType<typeof analysisLayout>
): Cutout => {
	const { canvasWidth: width, canvasHeight: height } = layout;
	const mask = new Uint8Array(width * height);
	let top = height;
	let bottom = 0;
	for (let i = 0; i < mask.length; i++) {
		if (pixels[i * 4 + 3] <= SOLID_ALPHA) continue;
		mask[i] = 1;
		const y = Math.floor(i / width);
		top = Math.min(top, y);
		bottom = Math.max(bottom, y);
	}
	if (bottom <= top) throw new Error("The photo has no figure in it");

	const base = baseOf(mask, width, bottom, top);
	const scale = Math.min(MAX_HEIGHT / (bottom - top), MAX_WIDTH / (width - PADDING * 2));
	const toX = (x: number) => (x - base.center) * scale;
	const toY = (y: number) => (bottom + 1 - y) * scale + FOOT_HEIGHT;

	const outline = traceContour(grow(mask, width, height, BORDER, bottom), width, height).flatMap(([x, y]) => [
		toX(x),
		toY(y),
	]);
	const xs = outline.filter((_, i) => i % 2 === 0);

	return {
		outline,
		photo: {
			left: toX(layout.x),
			bottom: toY(layout.y + layout.height),
			width: layout.width * scale,
			height: layout.height * scale,
		},
		foot: base.width * 0.5 * scale * 1.3,
		height: toY(top),
		halfWidth: (Math.max(...xs) - Math.min(...xs)) / 2,
	};
};

/** Width and middle of the stand in the photo, read a little above its lowest row. */
const baseOf = (mask: Uint8Array, width: number, bottom: number, top: number) => {
	const row = Math.round(bottom - (bottom - top) * 0.045);
	let left = width;
	let right = 0;
	for (let x = 0; x < width; x++) {
		if (!mask[row * width + x]) continue;
		left = Math.min(left, x);
		right = Math.max(right, x);
	}
	if (right - left < 14) {
		left = width * 0.25;
		right = width * 0.75;
	}
	return { width: right - left, center: (left + right) / 2 };
};

/** Widens a mask by some pixels, but never below the feet. */
const grow = (mask: Uint8Array, width: number, height: number, by: number, bottom: number) => {
	const grown = new Uint8Array(mask.length);
	for (let y = 0; y <= bottom; y++) {
		for (let x = 0; x < width; x++) {
			if (!mask[y * width + x]) continue;
			for (let dy = -by; dy <= by; dy++) {
				for (let dx = -by; dx <= by; dx++) {
					if (dx * dx + dy * dy > by * by + 1) continue;
					const toX = x + dx;
					const toY = y + dy;
					if (toX > 0 && toY > 0 && toX < width - 1 && toY < height - 1 && toY <= bottom) {
						grown[toY * width + toX] = 1;
					}
				}
			}
		}
	}
	return grown;
};
