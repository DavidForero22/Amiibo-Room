import { clamp, lerp } from "../engine/math";
import { buildBackdrop } from "./backdrop";
import type { BodyId } from "./bodies";
import type { Tint } from "./constellations";
import { faintSky } from "./deepField";
import { paintBody } from "./paintBody";
import { paintWonder } from "./paintWonder";
import { SIGHTS, type ConstellationSight, type SightId, type Star } from "./sights";
import { Lens, toDirection, type Aim } from "./sphere";
import type { WonderId } from "./wonders";

/** What is seen at one moment. */
export interface SkyShot {
	aim: Aim;
	/** Degrees that fit across the lens. */
	fieldOfView: number;
	found: ReadonlySet<SightId>;
	/** How much the name of each thing shows, from 0 to 1. Those missing do not show. */
	names: ReadonlyMap<SightId, number>;
	nameOf: (id: SightId) => string;
	/** What is being discovered, from 0 to 1. */
	finding: { id: SightId; progress: number } | null;
	/** In seconds, for the twinkling. It stays still with reduced motion. */
	time: number;
}

const FULL = Math.PI * 2;
/** From the hottest to the coolest. */
const TINTS: Record<Tint | "white", string> = { blue: "#a8c4ff", white: "#f4f6ff", yellow: "#ffecbc", orange: "#ffc98c", red: "#ff9f7a" };
/** Sky left between a star and the lines of its figure, in pixels. */
const GAP = 7;
const CLOUD_COLORS = ["#8da2ff", "#c69bff", "#7fb0ff", "#ff9fb8", "#9ad0ff"];
const GOLD = "#ffd9a0";
const RIM = 12;
const LABEL_SIZE = 15;

/** A soft patch of light or of dust, painted once and stamped many times. */
const createCloud = (color: string, strength = "14") => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const context = canvas.getContext("2d")!;
	const light = context.createRadialGradient(64, 64, 0, 64, 64, 64);
	light.addColorStop(0, `${color}${strength}`);
	light.addColorStop(1, `${color}00`);
	context.fillStyle = light;
	context.fillRect(0, 0, 128, 128);
	return canvas;
};

/** The halo of a star, with a bright heart. */
const createGlow = (color: string) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 96;
	const context = canvas.getContext("2d")!;
	const light = context.createRadialGradient(48, 48, 0, 48, 48, 48);
	light.addColorStop(0, `${color}cc`);
	light.addColorStop(0.18, `${color}55`);
	light.addColorStop(0.5, `${color}14`);
	light.addColorStop(1, `${color}00`);
	context.fillStyle = light;
	context.fillRect(0, 0, 96, 96);
	return canvas;
};

/** The thin cross of light that bright stars show in a telescope. */
const createSpikes = (color: string) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const context = canvas.getContext("2d")!;
	for (const isFlat of [true, false]) {
		const light = isFlat ? context.createLinearGradient(0, 64, 128, 64) : context.createLinearGradient(64, 0, 64, 128);
		light.addColorStop(0, `${color}00`);
		light.addColorStop(0.5, `${color}ff`);
		light.addColorStop(1, `${color}00`);
		context.fillStyle = light;
		if (isFlat) context.fillRect(0, 63, 128, 2);
		else context.fillRect(63, 0, 2, 128);
	}
	return canvas;
};

/** Paints the sky as seen through the telescope, with its brass ring. */
export class SkyPainter {
	readonly lens = new Lens();
	private readonly canvas: HTMLCanvasElement;
	private readonly context: CanvasRenderingContext2D;
	private readonly backdrop = buildBackdrop();
	private readonly cloudStamps = CLOUD_COLORS.map((color) => createCloud(color));
	private readonly dustStamp = createCloud("#04061a", "48");
	private readonly galaxyStamp = createCloud("#d8dcff", "ee");
	private readonly glows = new Map(Object.entries(TINTS).map(([tint, color]) => [tint, createGlow(color)]));
	private readonly spikes = new Map(Object.entries(TINTS).map(([tint, color]) => [tint, createSpikes(color)]));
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
		this.context.globalCompositeOperation = "source-over";
		this.paintDust(shot);
		this.context.globalCompositeOperation = "lighter";
		this.paintFaint(shot);
		this.paintStars(shot);
		this.paintFigures(shot);
		this.context.globalCompositeOperation = "source-over";
		this.paintWonders(shot);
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

	private paintDust({ fieldOfView }: SkyShot) {
		this.context.globalAlpha = clamp(fieldOfView / 30, 0.3, 1);
		for (const { at, size } of this.backdrop.dust) {
			const point = this.lens.project(at);
			const side = this.lens.pixelsPerDegree * 48 * size;
			if (!point || !this.isInside(point, side / 2)) continue;
			// Stretched, each one its own way, not to look like bubbles
			this.context.save();
			this.context.translate(...point);
			this.context.rotate(size * 40);
			this.context.drawImage(this.dustStamp, -side * 0.8, -side * 0.3, side * 1.6, side * 0.6);
			this.context.restore();
		}
		this.context.globalAlpha = 1;
	}

	/** The stars and far galaxies that come out when looking closer. */
	private paintFaint({ aim, fieldOfView }: SkyShot) {
		const { context, lens } = this;
		const { stars, galaxies } = faintSky(aim, fieldOfView);
		for (const { turn, rise, size, strength, hue } of stars) {
			const point = lens.project(toDirection({ turn, rise }));
			if (!point || !this.isInside(point, 4)) continue;
			context.globalAlpha = strength;
			context.fillStyle = hue < 0.14 ? TINTS.blue : hue > 0.8 ? TINTS.orange : TINTS.white;
			context.fillRect(point[0] - size, point[1] - size, size * 2, size * 2);
		}
		for (const { turn, rise, size, tilt, flat, strength } of galaxies) {
			const point = lens.project(toDirection({ turn, rise }));
			if (!point || !this.isInside(point, 60)) continue;
			const radius = Math.max(2.5, size * lens.pixelsPerDegree);
			context.save();
			context.translate(...point);
			context.rotate(tilt);
			context.globalAlpha = strength * 0.55;
			context.drawImage(this.galaxyStamp, -radius, -radius * flat, radius * 2, radius * flat * 2);
			context.restore();
		}
		context.globalAlpha = 1;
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
		const color = tint ?? "white";
		const radius = clamp(1.05 * 1.36 ** (4 - magnitude), 0.45, 9);
		const strength = clamp(1.25 - magnitude * 0.12, 0.4, 1) * (0.84 + 0.16 * Math.sin(time * 3 + magnitude * 90));
		context.globalAlpha = strength;
		context.fillStyle = TINTS[color];
		this.disc(x, y, radius < 2 ? radius : radius * 0.82);
		if (radius < 1.7) return;
		const halo = radius * 11;
		context.drawImage(this.glows.get(color)!, x - halo / 2, y - halo / 2, halo, halo);
		if (radius < 2.6) return;
		const reach = radius * 12;
		context.globalAlpha = strength * 0.6;
		context.drawImage(this.spikes.get(color)!, x - reach / 2, y - reach / 2, reach, reach);
		// A white heart, too bright to show its color
		context.globalAlpha = strength * 0.85;
		context.fillStyle = "#ffffff";
		this.disc(x, y, radius * 0.45);
	}

	private paintFigures(shot: SkyShot) {
		const { found, finding } = shot;
		for (const sight of SIGHTS) {
			if (sight.kind !== "constellation") continue;
			const isFound = found.has(sight.id);
			if (isFound || finding?.id === sight.id) this.paintFigure(sight, isFound ? 1 : finding!.progress, isFound, shot);
		}
	}

	/** Draws its lines one after another, up to `progress`. */
	private paintFigure({ id, at, stars, lines }: ConstellationSight, progress: number, isFound: boolean, shot: SkyShot) {
		const { context, lens } = this;
		const points = stars.map((star) => lens.project(star.at));
		context.lineCap = "round";
		context.beginPath();
		lines.forEach(([from, to], i) => {
			const [start, end] = [points[from], points[to]];
			const drawn = clamp(progress * lines.length - i, 0, 1);
			if (!start || !end || drawn === 0) return;
			// Short of both stars, so they stand out
			const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
			const gap = Math.min(GAP / (length || 1), 0.3);
			const reached = Math.min(drawn, 1 - gap);
			if (reached <= gap) return;
			context.moveTo(lerp(start[0], end[0], gap), lerp(start[1], end[1], gap));
			context.lineTo(lerp(start[0], end[0], reached), lerp(start[1], end[1], reached));
		});
		// A soft light under the line
		context.strokeStyle = isFound ? "#6f8fff26" : "#ffc87033";
		context.lineWidth = 7;
		context.stroke();
		context.strokeStyle = isFound ? "#a9c4ffb0" : GOLD;
		context.lineWidth = isFound ? 1.4 : 2.2;
		context.stroke();
		const middle = lens.project(at);
		if (middle) this.write(shot, id, middle[0], Math.max(...points.map((point) => point?.[1] ?? 0)) + 26);
	}

	/** Faint from far, and from farther still nothing, unless it has been found. */
	private paintWonders(shot: SkyShot) {
		const { found, fieldOfView, time } = shot;
		const { context, lens } = this;
		for (const sight of SIGHTS) {
			if (sight.kind !== "wonder") continue;
			const { close } = sight.wonder;
			const showing = found.has(sight.id) ? 1 : clamp((close * 2.5 - fieldOfView) / close, 0, 1);
			const point = showing && lens.project(sight.at);
			const radius = sight.size * lens.pixelsPerDegree;
			if (!point || !this.isInside(point, radius * 2 + 40)) continue;
			// The widest fade when looking much closer, to let see what is inside
			context.globalAlpha = showing * (sight.size > 1.5 ? clamp(fieldOfView / (sight.size * 3), 0.1, 1) : 1);
			paintWonder(context, sight.id as WonderId, ...point, radius, time);
			context.globalAlpha = 1;
			this.writeUnder(shot, sight.id, point, radius);
		}
	}

	/** Its name, under it but never outside of the lens. */
	private writeUnder(shot: SkyShot, id: SightId, [x, y]: readonly [number, number], radius: number) {
		const lens = this.circle;
		this.write(shot, id, x, Math.min(y + radius + 24, lens.y + lens.radius - 34));
	}

	private paintBodies(shot: SkyShot) {
		const { context, lens } = this;
		// Past the old closest look they grow no more: they would not fit
		const scale = Math.max(3.6, Math.min(lens.pixelsPerDegree, (this.circle.radius * 2) / 5) * 0.61);
		for (const sight of SIGHTS) {
			const point = sight.kind === "body" && lens.project(sight.at);
			if (!point || !this.isInside(point, 200)) continue;
			const [x, y] = point;
			const radius = sight.size * scale;
			const halo = radius * 1.7 + 8;
			const light = context.createRadialGradient(x, y, radius * 0.8, x, y, halo);
			light.addColorStop(0, `${sight.body.color}30`);
			light.addColorStop(1, `${sight.body.color}00`);
			context.fillStyle = light;
			this.disc(x, y, halo);
			paintBody(context, sight.id as BodyId, x, y, radius);
			this.writeUnder(shot, sight.id, point, radius);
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

	/** The name of something, as much as it shows. */
	private write({ names, nameOf }: SkyShot, id: SightId, x: number, y: number) {
		const showing = names.get(id);
		if (!showing) return;
		const { context } = this;
		const before = context.globalAlpha;
		context.globalAlpha = showing;
		context.font = this.font;
		context.textAlign = "center";
		context.fillStyle = "#cdd9ff";
		context.fillText(nameOf(id), x, y);
		context.globalAlpha = before;
	}
}
