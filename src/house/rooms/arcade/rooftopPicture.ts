import type { ScreenButton } from "../../engine/input/game";
import { type Chimney, RUNNER, type RooftopGame, type Washing, WORLD } from "./rooftopGame";

const { width: W, height: H, ground: GROUND } = WORLD;
const FONT = "DotGothic16, monospace";
const COLORS = {
	sky: "#141a3a", moon: "#f3dfae", far: "#232b58", near: "#2f3a70", window: "#e8a03a", roof: "#8a3f36", tile: "#6c2f2b",
	brick: "#c9705a", cap: "#e9d6b0", star: "#ffd45a", pole: "#8d7a6a", rope: "#cbbfa6", text: "#fff3d6", shade: "rgba(12,12,34,0.72)",
	table: "rgba(12,12,34,0.88)", button: "#ffb046", pointed: "#ffd08a", onButton: "#2a1303", you: "rgba(255,176,70,0.24)", place: "#a9a3c4", leave: "#4b3a5e", litLeave: "#75608c",
};

/** Clothes of the washing: colour and width of each piece, and how far from the hem it ends. */
const CLOTHES = [["#e9e4da", 0.42, 0], ["#4f9a94", 0.3, 5], ["#d9728f", 0.28, 1]] as const;
/** Height of the line. */
const ROPE = 72;

/** Big words over the game, from top to bottom. */
export interface Caption {
	title: string;
	lines: readonly string[];
}

/** The title screen: the button to play, and the records beside it. */
export interface Title {
	title: string;
	/** Of the game just played. */
	result?: string;
	play: string;
	heading: string;
	rows: readonly { name: string; points: number; isYou: boolean; isLatest?: boolean }[];
}

export type Overlay = Caption | Title;

/** The way out, always on the screen while there is somebody. */
export interface Buttons {
	leave: string;
	/** The key that does the same, if they are shown. */
	leaveKey?: string;
	lit?: ScreenButton;
	isPlaying: boolean;
}

const BUTTON = { x: 5, y: 56, width: 69, height: 25 };
const LEAVE = { x: 5, y: 87, width: 69, height: 18 };
/** Out of the way while playing. */
const SMALL_LEAVE = { x: 152, y: 6, width: 42, height: 18 };
const SMALL_LEAVE_WITH_KEY = { x: 126, y: 6, width: 68, height: 18 };
const leaveBox = (isPlaying: boolean, hasKey: boolean) => (isPlaying ? (hasKey ? SMALL_LEAVE_WITH_KEY : SMALL_LEAVE) : LEAVE);
const TABLE = { x: 79, y: 6, width: 116, first: 34, tall: 125, row: 16 };

/** A little around them counts too: fingers are wide. */
export const buttonAt = (x: number, y: number, isPlaying: boolean, hasKey: boolean): ScreenButton | undefined => {
	const isOn = (button: typeof BUTTON, around: number) =>
		x > button.x - 5 && x < button.x + button.width + 5 && y > button.y - around && y < button.y + button.height + around;
	if (isOn(leaveBox(isPlaying, hasKey), isPlaying ? 6 : 3)) return "leave";
	return !isPlaying && isOn(BUTTON, 3) ? "play" : undefined;
};

/** Draws the game as it is now. */
export const drawGame = (context: CanvasRenderingContext2D, game: RooftopGame, overlay?: Overlay, buttons?: Buttons) => {
	context.fillStyle = COLORS.sky;
	context.fillRect(0, 0, W, H);
	context.fillStyle = COLORS.moon;
	context.beginPath();
	context.arc(128, 38, 14, 0, Math.PI * 2);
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
	game.washing.forEach((washing) => drawWashing(context, washing));
	game.chimneys.forEach((chimney) => drawChimney(context, chimney));
	drawRunner(context, game);

	context.fillStyle = COLORS.text;
	context.font = `16px ${FONT}`;
	context.textAlign = "left";
	if (!overlay) context.fillText(String(game.score), 8, 20);
	else if ("rows" in overlay) drawTitle(context, overlay, buttons?.lit === "play");
	else drawCaption(context, overlay);
	if (buttons) drawLeave(context, buttons);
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

/** Sheets long enough to know that there is no jumping over them. */
const drawWashing = (context: CanvasRenderingContext2D, { x, width, hem }: Washing) => {
	context.fillStyle = COLORS.pole;
	for (const pole of [x - 7, x + width + 5]) context.fillRect(pole, GROUND - ROPE - 4, 2, ROPE + 4);
	context.fillStyle = COLORS.rope;
	context.fillRect(x - 7, GROUND - ROPE, width + 14, 1);
	let left = x;
	for (const [color, share, shorter] of CLOTHES) {
		const wide = width * share;
		const bottom = GROUND - hem - shorter;
		context.fillStyle = color;
		context.fillRect(left, GROUND - ROPE, wide - 1, bottom - GROUND + ROPE);
		context.fillStyle = "rgba(20,26,58,0.22)";
		context.fillRect(left, bottom - 4, wide - 1, 2);
		context.fillRect(left + wide / 2, GROUND - ROPE + 6, 1, bottom - GROUND + ROPE - 14);
		context.fillStyle = COLORS.cap;
		context.fillRect(left + 1, GROUND - ROPE - 2, 1, 4);
		left += wide;
	}
};

/** A little figure with its stand, like the ones in the house. */
const drawRunner = (context: CanvasRenderingContext2D, { height, distance, isJumping, isDucking, isOver }: RooftopGame) => {
	const bounce = isJumping || isDucking || isOver ? 0 : Math.abs(Math.sin(distance / 7)) * 2;
	context.save();
	context.translate(RUNNER.x + RUNNER.width / 2, GROUND - height - bounce);
	if (isOver) context.rotate(-1.2);
	else if (isJumping) context.rotate(-0.12);
	else if (isDucking) context.scale(1.2, 0.56);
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

const drawLeave = (context: CanvasRenderingContext2D, { leave, leaveKey, lit, isPlaying }: Buttons) => {
	const { x, y, width, height } = leaveBox(isPlaying, leaveKey !== undefined);
	context.fillStyle = lit === "leave" ? COLORS.litLeave : COLORS.leave;
	context.fillRect(x, y, width, height);
	context.fillStyle = COLORS.text;
	context.font = `12px ${FONT}`;
	context.textAlign = "center";
	const line = y + height / 2 + 4.3;
	if (!leaveKey) return context.fillText(leave, x + width / 2, line, width - 8);
	// The key goes in its own frame, as on the page
	const key = { x: x + width - 28, width: 24 };
	context.fillText(leave, x + (width - 28) / 2, line, width - 34);
	context.strokeStyle = COLORS.text;
	context.lineWidth = 1;
	context.strokeRect(key.x + 0.5, y + 3.5, key.width - 1, height - 7);
	context.font = `10px ${FONT}`;
	context.fillText(leaveKey, key.x + key.width / 2, line - 0.8, key.width - 4);
};

const drawTitle = (context: CanvasRenderingContext2D, { title, result, play, heading, rows }: Title, isLit: boolean) => {
	const write = (text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "left", most?: number) => {
		context.fillStyle = color;
		context.font = `${size}px ${FONT}`;
		context.textAlign = align;
		context.fillText(text, x, y, most);
	};
	const middle = BUTTON.x + BUTTON.width / 2;
	write(title, middle, 30, 20, COLORS.star, "center", BUTTON.width);
	if (result) write(result, middle, 46, 11, COLORS.text, "center", BUTTON.width);

	context.fillStyle = COLORS.onButton;
	context.fillRect(BUTTON.x, BUTTON.y + 2, BUTTON.width, BUTTON.height);
	context.fillStyle = isLit ? COLORS.pointed : COLORS.button;
	context.fillRect(BUTTON.x, BUTTON.y, BUTTON.width, BUTTON.height);
	context.font = `13px ${FONT}`;
	const wide = Math.min(context.measureText(play).width, BUTTON.width - 22);
	const left = middle - (wide + 11) / 2;
	const across = BUTTON.y + BUTTON.height / 2;
	context.fillStyle = COLORS.onButton;
	context.beginPath();
	context.moveTo(left, across - 4.5);
	context.lineTo(left + 7, across);
	context.lineTo(left, across + 4.5);
	context.fill();
	write(play, left + 11, across + 4.7, 13, COLORS.onButton, "left", wide);

	context.fillStyle = COLORS.table;
	context.fillRect(TABLE.x, TABLE.y, TABLE.width, H - TABLE.y * 2);
	write(heading, TABLE.x + 6, TABLE.y + 14, 12, COLORS.star);
	const right = TABLE.x + TABLE.width - 6;
	// The more there are, the closer they get
	const row = Math.min(TABLE.row, TABLE.tall / rows.length);
	rows.forEach(({ name, points, isYou, isLatest }, i) => {
		const y = TABLE.first + i * row;
		if (isYou) {
			context.fillStyle = COLORS.you;
			context.fillRect(TABLE.x + 2, y - 4 - row / 2, TABLE.width - 4, row - 1);
		}
		const color = isLatest ? COLORS.star : COLORS.text;
		write(String(i + 1), TABLE.x + 15, y, 10, COLORS.place, "right");
		write(name, TABLE.x + 19, y, 10, color, "left", 68);
		write(String(points), right, y, 10, color, "right");
	});
};
