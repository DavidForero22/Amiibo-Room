import { clamp, easeInOutSoft, lerp } from "../engine/math";
import { BODIES, type BodyId } from "./bodies";
import { prepareGlobes } from "./globes";
import { preparePortraits } from "./portraits";
import { SIGHTS, type Sight, type SightId } from "./sights";
import { SkyInput } from "./SkyInput";
import { SkyPainter } from "./SkyPainter";
import { angleBetween, mod, toAim, toDirection, type Aim } from "./sphere";
import { WONDERS, type WonderId } from "./wonders";

/** What is in the middle of the lens. "far" is something that has to be seen from closer. */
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
}

/** In the empty sky over Orion, which everybody knows. Nothing is discovered by just opening it. */
const START: Aim = { turn: 84, rise: 20 };
const START_FIELD = 70;
/** Degrees that fit across the lens. */
const FIELD = { min: 1, max: 100 };
/** With more than this in sight, planets are only dots. */
const CLOSE_FIELD = 24;
const MAX_RISE = 88;
const FIND_SECONDS = 1.3;
/** How fast a name gets to what it should show, so that it never pops up. */
const NAME_EASE = 7;
const FLY_SECONDS = 1.1;
/** Sweeping the sky, in pixels per second, nothing is discovered. */
const FAST = 500;

/** How far from the middle it still counts as being looked at, in degrees. */
const reachOf = ({ kind, size }: Sight, field: number) => {
	if (kind === "constellation") return Math.max(5, size * 0.7);
	return Math.max(size * (kind === "body" ? 1.3 : 1), field * 0.05);
};

/** Small things go before the large ones they are inside of. */
const rankOf = ({ kind, size }: Sight) => {
	if (kind === "constellation") return 0;
	return kind === "wonder" && size >= 1 ? 1 : 2;
};

/** Degrees across the lens from which something can be discovered. */
const closeOf = (sight: Sight) => {
	if (sight.kind === "constellation") return FIELD.max;
	return sight.kind === "body" ? CLOSE_FIELD : sight.wonder.close;
};

/**
 * How much of its name shows, from 0 to 1. It comes in little by little as the
 * look gets closer and as the thing gets to the middle, and leaves the same way.
 */
const nameShowing = (sight: Sight, field: number, away: number) => {
	// Constellations are read from where the telescope starts, the rest from where they can be discovered
	const near = sight.kind === "constellation" ? clamp((105 - field) / 40, 0, 1) : clamp((closeOf(sight) * 2.5 - field) / (closeOf(sight) * 1.5), 0, 1);
	const centred = clamp((1.8 - away / reachOf(sight, field)) / 1.1, 0, 1);
	return near * centred;
};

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
	/** How much each name shows right now. */
	private readonly names = new Map<SightId, number>();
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
		// Ready by the time they are found
		prepareGlobes(Object.keys(BODIES) as BodyId[]);
		preparePortraits(Object.keys(WONDERS) as WonderId[]);
		this.input = new SkyInput(canvas, { slide: this.slide, zoom: this.zoom });
		this.resizing = new ResizeObserver(() => {
			this.painter.resize();
			// It has been left blank
			if (this.isPaused) this.paint();
		});
		this.resizing.observe(canvas);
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
		let toField = 9;
		if (sight.kind === "constellation") toField = clamp(sight.size * 4.5, CLOSE_FIELD, START_FIELD);
		else if (sight.kind === "wonder") toField = clamp(sight.size * 5, FIELD.min, sight.wonder.close);
		this.flight = { from: this.aim, to: toAim(sight.at), fromField: this.field, toField, progress: 0 };
	}

	/** Drags the sky, in pixels. */
	readonly slide = (x: number, y: number) => {
		this.flight = null;
		this.slid += Math.hypot(x, y);
		const degrees = 1 / this.painter.lens.pixelsPerDegree;
		const rise = clamp(this.aim.rise + y * degrees, -MAX_RISE, MAX_RISE);
		// Near the poles a turn covers less sky
		const turn = this.aim.turn + (x * degrees) / Math.max(0.12, Math.cos((rise * Math.PI) / 180));
		this.aim = { turn: mod(turn, 360), rise };
	};

	private readonly onFrame = (now: number) => {
		this.frame = requestAnimationFrame(this.onFrame);
		const dt = clamp((now - this.lastTime) / 1000, 0, 0.05);
		this.lastTime = now;
		if (!this.options.reducedMotion) this.time += dt;
		this.fly(dt);
		this.look(dt);
		this.fadeNames(dt);
		this.paint();
	};

	private paint() {
		const { aim, field, found, focus, progress, time, names } = this;
		this.painter.paint({
			aim, fieldOfView: field, found, time,
			names, nameOf: this.options.nameOf,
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
		this.aim = { turn: mod(from.turn + turn * t, 360), rise: lerp(from.rise, to.rise, t) };
		if (progress === 1) this.flight = null;
	}

	/** Each name of something discovered goes towards what it should show from here. */
	private fadeNames(dt: number) {
		const middle = toDirection(this.aim);
		const step = 1 - Math.exp(-dt * NAME_EASE);
		for (const sight of SIGHTS) {
			if (!this.found.has(sight.id)) continue;
			const wanted = nameShowing(sight, this.field, angleBetween(middle, sight.at));
			const shown = lerp(this.names.get(sight.id) ?? 0, wanted, step);
			if (shown < 0.01 && !wanted) this.names.delete(sight.id);
			else this.names.set(sight.id, shown);
		}
	}

	/** Notices what is in the middle, and discovers it after a while looking at it. */
	private look(dt: number) {
		const isSweeping = this.flight !== null || this.slid > FAST * dt;
		this.slid = 0;
		const sight = this.sightInMiddle();
		if (sight?.id !== this.focus?.id) this.progress = 0;
		if (!sight) return this.setFocus(null);
		const { id } = sight;
		if (this.found.has(id)) return this.setFocus({ id, state: "found" });
		if (this.field > closeOf(sight)) {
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

	/** The closest to the middle, the smallest kinds first. What does not show yet is not there. */
	private sightInMiddle(): Sight | undefined {
		const middle = toDirection(this.aim);
		let best: Sight | undefined;
		let bestCloseness = 1;
		for (const sight of SIGHTS) {
			const closeness = angleBetween(middle, sight.at) / reachOf(sight, this.field);
			if (closeness >= 1) continue;
			if (sight.kind === "wonder" && !this.found.has(sight.id) && this.field > sight.wonder.close * 2.5) continue;
			const lead = best ? rankOf(sight) - rankOf(best) : 1;
			if (lead < 0 || (lead === 0 && closeness >= bestCloseness)) continue;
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
