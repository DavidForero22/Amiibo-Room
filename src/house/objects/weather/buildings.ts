import { randomBetween, randomPick } from "../../engine/math";

/** Buildings on nothing: the sky shows where there is no paint. */
export const drawBuildings = (context: CanvasRenderingContext2D, width: number, height: number) => {
	for (let x = -10; x < width; x += 34) {
		const roof = randomBetween(80, 230);
		context.fillStyle = `rgb(${randomBetween(10, 24)},${randomBetween(12, 20)},${randomBetween(22, 34)})`;
		context.fillRect(x, roof, 32, height);
		for (let y = roof + 8; y < height; y += 13) {
			for (let column = 0; column < 3; column++) {
				if (Math.random() > 0.35) continue;
				context.fillStyle = randomPick(["#ffbf69", "#ffe0a3", "#7fd8c4"]);
				context.fillRect(x + 4 + column * 9, y, 5, 6);
			}
		}
	}
};
