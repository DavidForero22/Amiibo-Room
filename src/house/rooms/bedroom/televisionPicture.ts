export const SCREEN_SIZE = { width: 256, height: 200 };

const { width: W, height: H } = SCREEN_SIZE;
const BARS = ["#c8c0a8", "#c9b03a", "#3aa79c", "#3f9a4c", "#a8457c", "#b23a30", "#2c3f8f"];
const FONT = "DotGothic16, monospace";

/** `picture` draws what is on, or nothing if it is off. */
export const drawScreen = (canvas: HTMLCanvasElement, picture?: (context: CanvasRenderingContext2D) => void) => {
	const context = canvas.getContext("2d")!;
	context.fillStyle = "#000";
	context.fillRect(0, 0, W, H);
	if (!picture) return;
	picture(context);
	context.fillStyle = "rgba(0,0,0,.24)";
	for (let y = 0; y < H; y += 3) context.fillRect(0, y, W, 1);
};

/** Colour bars with the time. */
export const drawTestCard = (context: CanvasRenderingContext2D) => {
	BARS.forEach((color, i) => {
		context.fillStyle = color;
		context.fillRect((i * W) / BARS.length, 0, W / BARS.length + 1, H * 0.68);
	});
	context.fillStyle = "#141414";
	context.fillRect(0, H * 0.68, W, H);
	context.fillStyle = "#f3e3c8";
	context.font = `30px ${FONT}`;
	context.textAlign = "center";
	const now = new Date();
	context.fillText(`${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`, W / 2, H * 0.9);
};
