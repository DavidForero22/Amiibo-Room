import { clamp, easeInOutSoft, lerp } from "../engine/math";
import { SIGHTS, type Sight, type SightId } from "./sights";
import { SkyInput } from "./SkyInput";
import { SkyPainter } from "./SkyPainter";
import { angleBetween, mod, toAim, toDirection, type Aim } from "./sphere";

/** What is in the middle of the lens. "far" is a planet that has to be seen from closer. */
export interface Focus {
	id: SightId;
	state: "found" | "finding" | "far";
}

export interface EyepieceOptions {
	canvas: HTMLCanvasElement;
	/** Already discovered. */
	found: readonly SightId[];
	nameOf: (id: SightId) => string;
	reducedMotion: boolean;
	onFocus: (focus: Focus | null) => void;
	onFind: (id: SightId) => void;
	/** It points somewhere else. */
	onAim: (aim: Aim) => void;
}

/** In the empty sky over Orion, which everybody knows. Nothing is discovered by just opening it. */
const START: Aim = { turn: 84, rise: 13 };
const START_FIELD = 70;
/** Degrees that fit across the lens. */
const FIELD = { min: 5, max: 100 };
/** With more than this in sight, planets are only dots. */
const CLOSE_FIELD = 24;
const MAX_RISE = 88;
const FIND_SECONDS = 1.3;
const FLY_SECONDS = 1.1;
/** Sweeping the sky, in pixels per second, nothing is discovered. */
const FAST = 500;

/** How far from the middle it still counts as being looked at, in degrees. */
const reachOf = ({ kind, size }: Sight, field: number) =>
	kind === "constellation" ? Math.max(5, size * 0.7) : Math.max(size * 1.3, field * 0.05);

/** The telescope from inside: moves around the sky and notices what is in the middle of the lens. */
export class Eyepiece {
	private readonly options: EyepieceOptions;
	private readonly painter: SkyPainter;
	private readonly input: SkyInput;
	private readonly resizing: ResizeObserver;
	private readonly found: Set<SightId>;

	private aim = START;
	private field = START_FIELD;
	private flight: { from: Aim; to: Aim; fromField: number; toField: number; progress: number } | null = null;
	private focus: Focus | null = null;
	private progress = 0;
	/** Pixels slid since the last frame. */
	private slid = 0;
	private time = 0;
	private lastTime = performance.now();
	private frame = 0;
	private isPaused = false;

	constructor(options: EyepieceOptions) {
		const { canvas, found } = options;
		this.options = options;
		this.found = new Set(found);
		this.painter = new SkyPainter(canvas);
		this.input = new SkyInput(canvas, { slide: this.slide, zoom: this.zoom });
		this.resizing = new ResizeObserver(() => {
			this.painter.resize();
			// It has been left blank
			if (this.isPaused) this.paint();
		});
		this.resizing.observe(canvas);
		options.onAim(this.aim);
		this.frame = requestAnimationFrame(this.onFrame);
	}

	dispose() {
		cancelAnimationFrame(this.frame);
		this.resizing.disconnect();
		this.input.dispose();
	}

	/** Something covers the sky, which stays still meanwhile. */
	setPaused(isPaused: boolean) {
		if (isPaused === this.isPaused) return;
		this.isPaused = isPaused;
		if (isPaused) cancelAnimationFrame(this.frame);
		else this.frame = requestAnimationFrame(this.onFrame);
	}

	/** Below 1, closer. */
	readonly zoom = (factor: number) => {
		this.flight = null;
		this.field = clamp(this.field * factor, FIELD.min, FIELD.max);
	};

	/** Turns to something, at the distance it is best seen from. */
	goTo(id: SightId) {
		const sight = SIGHTS.find((sight) => sight.id === id)!;
		const toField = sight.kind === "constellation" ? clamp(sight.size * 4.5, CLOSE_FIELD, START_FIELD) : 9;
		this.flight = { from: this.aim, to: toAim(sight.at), fromField: this.field, toField, progress: 0 };
	}

	private readonly slide = (x: number, y: number) => {
		this.flight = null;
		this.slid += Math.hypot(x, y);
		const degrees = 1 / this.painter.lens.pixelsPerDegree;
		const rise = clamp(this.aim.rise + y * degrees, -MAX_RISE, MAX_RISE);
		// Near the poles a turn covers less sky
		const turn = this.aim.turn + (x * degrees) / Math.max(0.12, Math.cos((rise * Math.PI) / 180));
		this.point({ turn: mod(turn, 360), rise });
	};

	private point(aim: Aim) {
		this.aim = aim;
		this.options.onAim(aim);
	}

	private readonly onFrame = (now: number) => {
		this.frame = requestAnimationFrame(this.onFrame);
		const dt = clamp((now - this.lastTime) / 1000, 0, 0.05);
		this.lastTime = now;
		if (!this.options.reducedMotion) this.time += dt;
		this.fly(dt);
		this.look(dt);
		this.paint();
	};

	private paint() {
		const { aim, field, found, focus, progress, time } = this;
		this.painter.paint({
			aim, fieldOfView: field, found, time,
			named: focus?.state === "found" ? { id: focus.id, text: this.options.nameOf(focus.id) } : null,
			finding: focus?.state === "finding" ? { id: focus.id, progress } : null,
		});
	}

	private fly(dt: number) {
		const { flight } = this;
		if (!flight) return;
		flight.progress = this.options.reducedMotion ? 1 : Math.min(1, flight.progress + dt / FLY_SECONDS);
		const { from, to, fromField, toField, progress } = flight;
		const t = easeInOutSoft(progress);
		// Around the shorter way
		const turn = mod(to.turn - from.turn + 180, 360) - 180;
		this.field = lerp(fromField, toField, t);
		this.point({ turn: mod(from.turn + turn * t, 360), rise: lerp(from.rise, to.rise, t) });
		if (progress === 1) this.flight = null;
	}

	/** Notices what is in the middle, and discovers it after a while looking at it. */
	private look(dt: number) {
		const isSweeping = this.flight !== null || this.slid > FAST * dt;
		this.slid = 0;
		const sight = this.sightInMiddle();
		if (sight?.id !== this.focus?.id) this.progress = 0;
		if (!sight) return this.setFocus(null);
		const { id, kind } = sight;
		if (this.found.has(id)) return this.setFocus({ id, state: "found" });
		if (kind === "body" && this.field > CLOSE_FIELD) {
			this.progress = 0;
			return this.setFocus({ id, state: "far" });
		}
		// What is only passed by is not announced
		if (isSweeping && this.progress === 0) return this.setFocus(null);
		this.setFocus({ id, state: "finding" });
		if (!isSweeping) this.progress += dt / FIND_SECONDS;
		if (this.progress < 1) return;
		this.found.add(id);
		this.options.onFind(id);
		this.setFocus({ id, state: "found" });
	}

	/** The closest to the middle. Planets go before the figure they are in. */
	private sightInMiddle(): Sight | undefined {
		const middle = toDirection(this.aim);
		let best: Sight | undefined;
		let bestCloseness = 1;
		for (const sight of SIGHTS) {
			const closeness = angleBetween(middle, sight.at) / reachOf(sight, this.field);
			if (closeness >= 1) continue;
			const isBetter = best?.kind === sight.kind || !best ? closeness < bestCloseness : sight.kind === "body";
			if (!isBetter) continue;
			best = sight;
			bestCloseness = closeness;
		}
		return best;
	}

	private setFocus(focus: Focus | null) {
		if (focus?.id === this.focus?.id && focus?.state === this.focus?.state) return;
		this.focus = focus;
		this.options.onFocus(focus);
	}
}
