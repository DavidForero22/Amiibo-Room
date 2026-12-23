import { randomBetween } from "../../engine/math";
import type { View } from "../../objects/weather/skyGlass";

const drawGarden = (context: CanvasRenderingContext2D, width: number, height: number) => {
	for (const [color, ground, size] of [["#86a58c", 0.6, 46], ["#5d8a58", 0.72, 38], ["#3c6b3e", 0.86, 30]] as const) {
		context.fillStyle = color;
		context.fillRect(0, height * ground, width, height);
		for (let x = 0; x < width; x += size * 0.7) {
			context.beginPath();
			context.arc(x, height * ground, size * randomBetween(0.5, 1), 0, Math.PI * 2);
			context.fill();
		}
	}
};

/** The garden behind the house, for what is seen through the glass. */
export const GARDEN: View = { draw: drawGarden, land: { horizon: 0x3f6078, zenith: 0x142244, moon: [0.58, 0.76, 0.06] } };
