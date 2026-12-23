import { randomBetween } from "../../engine/math";

/** The garden by moonlight, for what is seen through the glass. */
export const drawGarden = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const sky = context.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, "#142244");
	sky.addColorStop(1, "#3f6078");
	context.fillStyle = sky;
	context.fillRect(0, 0, width, height);
	const halo = context.createRadialGradient(width * 0.36, height * 0.24, 8, width * 0.36, height * 0.24, 90);
	halo.addColorStop(0, "rgba(255,240,205,1)");
	halo.addColorStop(0.22, "rgba(255,236,196,0.95)");
	halo.addColorStop(0.26, "rgba(170,195,230,0.4)");
	halo.addColorStop(1, "rgba(120,150,200,0)");
	context.fillStyle = halo;
	context.fillRect(0, 0, width, height);
	for (const [color, ground, size] of [["#24404e", 0.6, 46], ["#1a3036", 0.72, 38], ["#10201f", 0.86, 30]] as const) {
		context.fillStyle = color;
		context.fillRect(0, height * ground, width, height);
		for (let x = 0; x < width; x += size * 0.7) {
			context.beginPath();
			context.arc(x, height * ground, size * randomBetween(0.5, 1), 0, Math.PI * 2);
			context.fill();
		}
	}
};
