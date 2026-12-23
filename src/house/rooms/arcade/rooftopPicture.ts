import { type Chimney, RUNNER, type RooftopGame, WORLD } from "./rooftopGame";

const { width: W, height: H, ground: GROUND } = WORLD;
const FONT = "DotGothic16, monospace";
const COLORS = {
	sky: "#141a3a", moon: "#f3dfae", far: "#232b58", near: "#2f3a70", window: "#e8a03a", roof: "#8a3f36", tile: "#6c2f2b",
	brick: "#c9705a", cap: "#e9d6b0", star: "#ffd45a", text: "#fff3d6", shade: "rgba(12,12,34,0.72)",
};

/** Big words over the game, from top to bottom. */
export interface Caption {
	title: string;
	lines: readonly string[];
}

/** Draws the game as it is now. */
export const drawGame = (context: CanvasRenderingContext2D, game: RooftopGame, caption?: Caption) => {
	context.fillStyle = COLORS.sky;
	context.fillRect(0, 0, W, H);
	context.fillStyle = COLORS.moon;
	context.beginPath();
	context.arc(158, 34, 14, 0, Math.PI * 2);
	context.fill();
	drawCity(context, game.distance * 0.15, COLORS.far, 34, 62);
	drawCity(context, game.distance * 0.4, COLORS.near, 26, 34);

	context.fillStyle = COLORS.roof;
	context.fillRect(0, GROUND, W, H);
	context.fillStyle = COLORS.tile;
	for (let row = 0; row < 3; row++) {
		context.fillRect(0, GROUND + 3 + row * 11, W, 2);
		for (let x = -((game.distance + row * 8) % 16); x < W; x += 16) context.fillRect(x, GROUND + 5 + row * 11, 2, 9);
	}
	game.chimneys.forEach((chimney) => drawChimney(context, chimney));
	context.fillStyle = COLORS.star;
	for (const { x, y } of game.stars) {
		context.fillRect(x - 5, GROUND - y - 1, 10, 3);
		context.fillRect(x - 1, GROUND - y - 5, 3, 10);
	}
	drawRunner(context, game);

	context.fillStyle = COLORS.text;
	context.font = `16px ${FONT}`;
	context.textAlign = "left";
	if (!caption) context.fillText(String(game.score), 8, 20);
	else drawCaption(context, caption);
	context.fillStyle = "rgba(0,0,0,0.2)";
	for (let y = 0; y < H; y += 3) context.fillRect(0, y, W, 1);
};

/** Blocks of flats going by. Each one always looks the same. */
const drawCity = (context: CanvasRenderingContext2D, moved: number, color: string, block: number, tall: number) => {
	const first = Math.floor(moved / block);
	for (let i = first; i <= first + W / block + 1; i++) {
		const height = tall * (0.55 + ((i * 37) % 11) / 20);
		const x = Math.floor(i * block - moved);
		context.fillStyle = color;
		context.fillRect(x, GROUND - height, block - 3, height);
		context.fillStyle = COLORS.window;
		if (i % 3) context.fillRect(x + 6 + (i % 2) * 8, GROUND - height + 7, 3, 4);
	}
};

const drawChimney = (context: CanvasRenderingContext2D, { x, width, height }: Chimney) => {
	context.fillStyle = COLORS.brick;
	context.fillRect(x + 1, GROUND - height, width - 2, height);
	context.fillStyle = COLORS.cap;
	context.fillRect(x - 1, GROUND - height, width + 2, 4);
};

/** A little figure with its stand, like the ones in the house. */
const drawRunner = (context: CanvasRenderingContext2D, { height, distance, isJumping, isOver }: RooftopGame) => {
	const bounce = isJumping || isOver ? 0 : Math.abs(Math.sin(distance / 7)) * 2;
	context.save();
	context.translate(RUNNER.x + RUNNER.width / 2, GROUND - height - bounce);
	if (isOver) context.rotate(-1.2);
	else if (isJumping) context.rotate(-0.12);
	const part = (color: string, x: number, y: number, width: number, tall: number) => {
		context.fillStyle = color;
		context.fillRect(x, -y - tall, width, tall);
	};
	part("#e9e4da", -8, 0, 16, 3);
	part("#3d6f9e", -4, 3, 3, 4);
	part("#3d6f9e", 1, 3, 3, 4);
	part("#c8452c", -5, 6, 10, 6);
	part("#f0c49a", -4, 12, 8, 5);
	part("#e8a03a", -5, 16, 10, 3);
	part("#e8a03a", 3, 16, 5, 1);
	part("#2a1f1c", 1, 13, 2, 2);
	context.restore();
};

const drawCaption = (context: CanvasRenderingContext2D, { title, lines }: Caption) => {
	context.fillStyle = COLORS.shade;
	context.fillRect(0, 22, W, 34 + lines.length * 18);
	context.textAlign = "center";
	context.fillStyle = COLORS.star;
	context.font = `24px ${FONT}`;
	context.fillText(title, W / 2, 47, W - 12);
	context.fillStyle = COLORS.text;
	context.font = `14px ${FONT}`;
	lines.forEach((line, i) => context.fillText(line, W / 2, 68 + i * 18, W - 12));
};
