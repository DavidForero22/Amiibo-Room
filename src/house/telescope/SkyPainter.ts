import { clamp, lerp } from "../engine/math";
import { buildBackdrop } from "./backdrop";
import type { Tint } from "./constellations";
import { paintBody } from "./paintBody";
import { SIGHTS, type ConstellationSight, type SightId, type Star } from "./sights";
import { Lens, type Aim } from "./sphere";

/** What is seen at one moment. */
export interface SkyShot {
	aim: Aim;
	/** Degrees that fit across the lens. */
	fieldOfView: number;
	found: ReadonlySet<SightId>;
	/** The only thing that shows its name. */
	named: { text: string; id: SightId } | null;
	/** What is being discovered, from 0 to 1. */
	finding: { id: SightId; progress: number } | null;
	/** In seconds, for the twinkling. It stays still with reduced motion. */
	time: number;
}

const FULL = Math.PI * 2;
const TINTS: Record<Tint | "white", string> = { white: "#ffffff", orange: "#ffc09a", blue: "#bcd2ff", yellow: "#ffe9b8" };
const CLOUD_COLORS = ["#8da2ff", "#c69bff", "#7fb0ff", "#ff9fb8", "#9ad0ff"];
const GOLD = "#ffd9a0";
const RIM = 12;
const LABEL_SIZE = 15;

/** A soft patch of light, painted once and stamped many times. */
const createCloud = (color: string) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const context = canvas.getContext("2d")!;
	const light = context.createRadialGradient(64, 64, 0, 64, 64, 64);
	light.addColorStop(0, `${color}14`);
	light.addColorStop(1, `${color}00`);
	context.fillStyle = light;
	context.fillRect(0, 0, 128, 128);
	return canvas;
};

/** Paints the sky as seen through the telescope, with its brass ring. */
export class SkyPainter {
	readonly lens = new Lens();
	private readonly canvas: HTMLCanvasElement;
	private readonly context: CanvasRenderingContext2D;
	private readonly backdrop = buildBackdrop();
	private readonly cloudStamps = CLOUD_COLORS.map(createCloud);
	private readonly font: string;
	private width = 1;
	private height = 1;

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		this.context = canvas.getContext("2d")!;
		this.font = `${LABEL_SIZE}px ${getComputedStyle(canvas).fontFamily}`;
		this.resize();
	}

	resize() {
		const { canvas } = this;
		const density = Math.min(2, devicePixelRatio || 1);
		this.width = canvas.clientWidth;
		this.height = canvas.clientHeight;
		canvas.width = Math.round(this.width * density);
		canvas.height = Math.round(this.height * density);
		this.context.setTransform(density, 0, 0, density, 0, 0);
	}

	/** The lens, in the middle. On tall screens it takes the whole width. */
	private get circle() {
		const { width, height } = this;
		return { x: width / 2, y: height / 2, radius: Math.min(width, height) * (width < height ? 0.5 : 0.485) };
	}

	paint(shot: SkyShot) {
		this.lens.aim(shot.aim, shot.fieldOfView, this.circle);
		this.paintNight();
		this.context.globalCompositeOperation = "lighter";
		this.paintClouds(shot);
		this.paintStars(shot);
		this.paintFigures(shot);
		this.context.globalCompositeOperation = "source-over";
		this.paintBodies(shot);
		this.paintTube(shot.aim);
		this.paintCross(shot.finding?.progress ?? 0);
	}

	private paintNight() {
		const { context, width, height } = this;
		const { x, y } = this.circle;
		const night = context.createRadialGradient(x, y, 0, x, y, Math.max(width, height) * 0.6);
		night.addColorStop(0, "#131c46");
		night.addColorStop(1, "#070a1c");
		context.fillStyle = night;
		context.fillRect(0, 0, width, height);
	}

	private isInside([x, y]: readonly [number, number], margin: number) {
		return x > -margin && y > -margin && x < this.width + margin && y < this.height + margin;
	}

	private paintClouds({ fieldOfView }: SkyShot) {
		// From up close they would cover everything with a flat color
		this.context.globalAlpha = clamp(fieldOfView / 45, 0.25, 1);
		for (const { at, size, color } of this.backdrop.clouds) {
			const point = this.lens.project(at);
			const side = this.lens.pixelsPerDegree * 48 * size;
			if (!point || !this.isInside(point, side / 2)) continue;
			this.context.drawImage(this.cloudStamps[color % this.cloudStamps.length], point[0] - side / 2, point[1] - side / 2, side, side);
		}
	}

	private paintStars({ fieldOfView, time }: SkyShot) {
		// The closer the look, the fainter the stars that come out
		const faintest = clamp(6.9 - Math.log2(fieldOfView / 18) * 0.75, 3.9, 7);
		for (const star of this.backdrop.stars) {
			if (star.magnitude > faintest) continue;
			const point = this.lens.project(star.at);
			if (point && this.isInside(point, 20)) this.paintStar(star, point, time);
		}
		this.context.globalAlpha = 1;
	}

	private paintStar({ magnitude, tint }: Star, [x, y]: readonly [number, number], time: number) {
		const { context } = this;
		const radius = clamp(1.05 * 1.36 ** (4 - magnitude), 0.45, 9);
		context.fillStyle = TINTS[tint ?? "white"];
		context.globalAlpha = clamp(1.25 - magnitude * 0.12, 0.4, 1) * (0.8 + 0.2 * Math.sin(time * 3 + magnitude * 90));
		this.disc(x, y, radius);
		if (radius < 2.6) return;
		context.globalAlpha = 0.16;
		this.disc(x, y, radius * 3.4);
		context.globalAlpha = 0.4;
		context.fillRect(x - radius * 4, y - 0.5, radius * 8, 1);
		context.fillRect(x - 0.5, y - radius * 4, 1, radius * 8);
	}

	private paintFigures({ found, finding, named }: SkyShot) {
		for (const sight of SIGHTS) {
			if (sight.kind !== "constellation") continue;
			const isFound = found.has(sight.id);
			if (isFound || finding?.id === sight.id) this.paintFigure(sight, isFound ? 1 : finding!.progress, isFound, named);
		}
	}

	/** Draws its lines one after another, up to `progress`. */
	private paintFigure({ id, at, stars, lines }: ConstellationSight, progress: number, isFound: boolean, named: SkyShot["named"]) {
		const { context, lens } = this;
		const points = stars.map((star) => lens.project(star.at));
		context.strokeStyle = isFound ? "#a9c4ffb0" : GOLD;
		context.lineWidth = isFound ? 1.4 : 2.2;
		context.beginPath();
		lines.forEach(([from, to], i) => {
			const [start, end] = [points[from], points[to]];
			const drawn = clamp(progress * lines.length - i, 0, 1);
			if (!start || !end || drawn === 0) return;
			context.moveTo(...start);
			context.lineTo(lerp(start[0], end[0], drawn), lerp(start[1], end[1], drawn));
		});
		context.stroke();
		const middle = lens.project(at);
		if (named?.id !== id || !middle) return;
		this.write(named.text, middle[0], Math.max(...points.map((point) => point?.[1] ?? 0)) + 26);
	}

	private paintBodies({ named }: SkyShot) {
		const { context, lens } = this;
		const scale = Math.max(3.6, lens.pixelsPerDegree * 0.61);
		for (const sight of SIGHTS) {
			const point = sight.kind === "body" && lens.project(sight.at);
			if (!point || !this.isInside(point, 200)) continue;
			const [x, y] = point;
			const radius = sight.size * scale;
			context.globalAlpha = 0.14;
			context.fillStyle = sight.body.color;
			this.disc(x, y, radius * 1.5 + 4);
			context.globalAlpha = 1;
			paintBody(context, sight.body, x, y, radius);
			if (named?.id === sight.id) this.write(named.text, x, y + radius + 24);
		}
	}

	/** The dark inside of the tube, and its ring with the marks of where it points. */
	private paintTube({ turn }: Aim) {
		const { context, width, height } = this;
		const { x, y, radius } = this.circle;
		context.beginPath();
		context.rect(0, 0, width, height);
		context.arc(x, y, radius, 0, FULL, true);
		context.fillStyle = "#07070de6";
		context.fill();

		const edge = context.createRadialGradient(x, y, radius * 0.72, x, y, radius);
		edge.addColorStop(0, "#00000000");
		edge.addColorStop(1, "#000000bb");
		context.fillStyle = edge;
		this.disc(x, y, radius);

		const brass = context.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
		brass.addColorStop(0, "#f3d38a");
		brass.addColorStop(0.5, "#8d6428");
		brass.addColorStop(1, "#d9ab58");
		context.strokeStyle = brass;
		context.lineWidth = RIM;
		context.beginPath();
		context.arc(x, y, radius, 0, FULL);
		context.stroke();

		context.strokeStyle = "#3a2508";
		context.lineWidth = 1.5;
		context.beginPath();
		for (let mark = 0; mark < 360; mark += 5) {
			const angle = ((mark + turn - 90) * Math.PI) / 180;
			const inner = radius + (mark % 30 ? -3 : -RIM / 2);
			context.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
			context.lineTo(x + Math.cos(angle) * (radius + 5), y + Math.sin(angle) * (radius + 5));
		}
		context.stroke();
	}

	/** The cross in the middle, with a ring that closes around it when something is being discovered. */
	private paintCross(progress: number) {
		const { context } = this;
		const { x, y } = this.circle;
		context.strokeStyle = `${GOLD}80`;
		context.lineWidth = 1.5;
		context.beginPath();
		for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
			context.moveTo(x + dx * 20, y + dy * 20);
			context.lineTo(x + dx * 34, y + dy * 34);
		}
		context.stroke();
		if (!progress) return;
		context.strokeStyle = GOLD;
		context.lineWidth = 4;
		context.beginPath();
		context.arc(x, y, 27, -Math.PI / 2, -Math.PI / 2 + progress * FULL);
		context.stroke();
	}

	private disc(x: number, y: number, radius: number) {
		this.context.beginPath();
		this.context.arc(x, y, radius, 0, FULL);
		this.context.fill();
	}

	private write(text: string, x: number, y: number) {
		const { context } = this;
		context.font = this.font;
		context.textAlign = "center";
		context.fillStyle = "#cdd9ff";
		context.fillText(text, x, y);
	}
}
