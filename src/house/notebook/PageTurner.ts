import { clamp, lerp, smoothstep } from "../engine/math";
import { Leaf } from "./Leaf";

interface Options {
	pad: HTMLElement;
	/** One for each page, one over the other. */
	sheets: readonly HTMLElement[];
	/** What the sheet in the air darkens. */
	shadow: HTMLElement;
	page: number;
	reducedMotion: boolean;
	/** These sheets are about to be seen, and have to be written by the time it returns. */
	onNeed: (pages: readonly number[]) => void;
	onTurn: (page: number) => void;
	/** Nothing moves any more. */
	onRest: (page: number) => void;
	onRustle: (isForward: boolean, seconds: number) => void;
}

/** A sheet on its own way, or in the hand while `pulledTo` is set. */
interface Flight {
	leaf: Leaf;
	isForward: boolean;
	from: number;
	to: number;
	/** How much of the way it has gone. */
	progress: number;
	seconds: number;
	delay: number;
	/** Thrown, so it does not start from rest. */
	isThrown: boolean;
	isHeard: boolean;
	isSettling: boolean;
	pulledTo?: number;
}

interface Hold {
	pointer: number;
	since: number;
	y: number;
	flight?: Flight;
}

const TURN = 0.95;
const SETTLE = 0.26;
/** Going far, only a few sheets are seen passing by. */
const RIFFLE = { sheets: 5, seconds: 0.7, beat: 0.085 };
const DRAG_START = 8;
/** Pulled for less than this, in milliseconds, it does not need to get far. */
const FLICK = 250;
/** Pulling back faster than this is a change of mind. */
const REGRET = 0.7;

/** Turns the sheets of a pad with rings on top, on request or pulled by hand. */
export class PageTurner {
	private readonly options: Options;
	private page: number;
	private flights: Flight[] = [];
	private hold?: Hold;
	private wasDragged = false;
	private frame = 0;
	private lastTime = 0;
	private readonly listeners = new AbortController();

	constructor(options: Options) {
		this.options = options;
		this.page = options.page;
		this.show(this.page);
		options.onRest(this.page);

		const { pad } = options;
		const { signal } = this.listeners;
		pad.addEventListener("pointerdown", this.grab, { signal });
		pad.addEventListener("pointermove", this.pull, { signal });
		pad.addEventListener("pointerup", this.release, { signal });
		pad.addEventListener("pointercancel", this.release, { signal });
		// Pulling a sheet is not pressing what is written on it
		pad.addEventListener("click", (event) => this.wasDragged && event.stopPropagation(), { signal, capture: true });
	}

	dispose() {
		this.listeners.abort();
		cancelAnimationFrame(this.frame);
		this.flights.forEach(({ leaf }) => leaf.remove());
	}

	turn(pages: number) {
		this.open(this.page + pages);
	}

	open(target: number) {
		const page = clamp(target, 0, this.options.sheets.length - 1);
		if (page === this.page) return;
		const isForward = page > this.page;
		if (this.options.reducedMotion || this.flights.some((flight) => flight.isForward !== isForward)) this.finish();

		const from = this.page;
		const distance = Math.abs(page - from);
		const count = this.options.reducedMotion ? 0 : Math.min(distance, RIFFLE.sheets);
		// Going, the first to leave is on top. Coming back, the last to arrive is
		const passing = Array.from({ length: count }, (_, i) =>
			isForward ? from + Math.floor((i * distance) / count) : from - Math.ceil(((i + 1) * distance) / count));
		this.options.onNeed([page, ...passing]);
		this.setPage(page);
		if (this.options.reducedMotion) {
			this.show(page);
			this.options.onRest(page);
			return;
		}

		const seconds = count > 1 ? RIFFLE.seconds : TURN;
		passing.forEach((sheet, i) => {
			const flight = this.lift(sheet, isForward, isForward ? (count - i) * 0.5 : 0.3 + i * 0.5);
			this.send(flight, isForward ? 1 : 0, { seconds, delay: i * RIFFLE.beat });
		});
		if (isForward) this.show(page);
	}

	private setPage(page: number) {
		this.page = page;
		this.options.onTurn(page);
	}

	/** Puts a page on top of the pad. */
	private show(page: number) {
		this.options.sheets.forEach((sheet, i) => sheet.toggleAttribute("data-shown", i === page));
	}

	private lift(page: number, isForward: boolean, height = 0): Flight {
		const leaf = new Leaf(page, isForward, this.options.sheets[page], height);
		const rest = leaf.turned;
		const flight = {
			leaf, isForward, from: rest, to: rest, progress: 0, seconds: TURN, delay: 0, isThrown: false, isHeard: false, isSettling: false,
		};
		this.flights.push(flight);
		return flight;
	}

	private send(flight: Flight, to: number, { seconds = TURN, delay = 0, isThrown = false } = {}) {
		const from = flight.leaf.turned;
		Object.assign(flight, {
			from, to, delay, isThrown, progress: 0, pulledTo: undefined, seconds: Math.max(0.3, seconds * Math.abs(to - from) ** 0.7),
		});
		this.run();
	}

	private run() {
		if (this.frame) return;
		this.lastTime = performance.now();
		this.frame = requestAnimationFrame(this.tick);
	}

	private readonly tick = (time: number) => {
		const dt = clamp((time - this.lastTime) / 1000, 0, 0.04);
		this.lastTime = time;
		for (const flight of [...this.flights]) this.move(flight, dt);
		this.castShadow();
		this.frame = this.flights.length ? requestAnimationFrame(this.tick) : 0;
	};

	private move(flight: Flight, dt: number) {
		const { leaf } = flight;
		if (flight.pulledTo !== undefined) {
			const before = leaf.turned;
			leaf.turned = lerp(before, flight.pulledTo, 1 - Math.exp(-dt * 16));
			if (dt) leaf.pull = clamp(lerp(leaf.pull, (leaf.turned - before) / dt, 0.3), -2, 2);
		} else if (flight.isSettling) {
			leaf.settling += dt / SETTLE;
			if (leaf.settling >= 1) return this.land(flight);
		} else if (flight.delay > 0) {
			flight.delay -= dt;
			return;
		} else {
			leaf.pull *= Math.exp(-dt * 9);
			flight.progress = Math.min(1, flight.progress + dt / flight.seconds);
			const { progress } = flight;
			if (!flight.isHeard && progress > 0.08) {
				flight.isHeard = true;
				this.options.onRustle(flight.isForward, flight.seconds);
			}
			leaf.turned = lerp(flight.from, flight.to, flight.isThrown ? 1 - (1 - progress) ** 2 : smoothstep(progress, 0, 1));
			if (progress === 1) {
				// Only the last one bounces: those under it would stick out through it
				if (flight.to === 1 || flight !== this.flights.at(-1)) return this.land(flight);
				flight.isSettling = true;
			}
		}
		leaf.pose();
	}

	private land(flight: Flight) {
		if (flight.to === 0) this.show(flight.leaf.page);
		flight.leaf.remove();
		this.flights = this.flights.filter((other) => other !== flight);
		if (!this.flights.length) this.options.onRest(this.page);
	}

	/** Everything in the air gets where it was going. */
	private finish() {
		this.flights.forEach(({ leaf }) => leaf.remove());
		this.flights = [];
		this.show(this.page);
	}

	/** On the page below, from the lowest of the sheets that are over it. */
	private castShadow() {
		const { shadow, pad } = this.options;
		const over = this.flights.map(({ leaf }) => leaf.edge).filter(({ below, above }) => below > 0 && above > 0);
		const edge = over.sort((a, b) => b.below - a.below)[0];
		shadow.style.opacity = edge ? String(0.55 * clamp(1 - edge.above / 620, 0.12, 1)) : "0";
		if (!edge) return;
		shadow.style.height = `${clamp(edge.below + edge.above * 0.32, 0, pad.clientHeight)}px`;
		shadow.style.setProperty("--blur", `${clamp(8 + edge.above * 0.12, 8, 60)}%`);
	}

	/* ---- By hand ---- */

	private readonly grab = (event: PointerEvent) => {
		if (event.button || this.hold) return;
		this.hold = { pointer: event.pointerId, since: event.timeStamp, y: event.clientY };
		this.wasDragged = false;
	};

	private readonly pull = (event: PointerEvent) => {
		const { hold } = this;
		if (!hold || event.pointerId !== hold.pointer) return;
		const { pad, sheets, reducedMotion } = this.options;
		const distance = event.clientY - hold.y;

		if (!hold.flight) {
			if (Math.abs(distance) < DRAG_START) return;
			const isForward = distance < 0;
			this.wasDragged = true;
			if (reducedMotion || this.page === (isForward ? sheets.length - 1 : 0)) {
				this.hold = undefined;
				return this.turn(isForward ? 1 : -1);
			}
			this.finish();
			this.options.onNeed([this.page, this.page + (isForward ? 1 : -1)]);
			pad.setPointerCapture(event.pointerId);
			hold.flight = this.lift(isForward ? this.page : this.page - 1, isForward);
			if (isForward) this.show(this.page + 1);
			this.run();
		}
		const part = distance / pad.clientHeight;
		hold.flight.pulledTo = hold.flight.isForward ? clamp(-part * 0.62, 0, 0.62) : clamp(0.72 - part * 0.8, 0.02, 1);
	};

	/** The sheet goes on, or back to its place if it was let go too soon. */
	private readonly release = (event: PointerEvent) => {
		const { hold } = this;
		if (!hold || event.pointerId !== hold.pointer) return;
		this.hold = undefined;
		const { flight } = hold;
		if (!flight) return;

		const { isForward, leaf: { turned, pull } } = flight;
		const towards = isForward ? pull : -pull;
		const isFar = isForward ? turned > 0.24 : turned < 0.62;
		const isFlick = event.timeStamp - hold.since < FLICK;
		const isTurned = event.type === "pointerup" && (isFar || isFlick) && towards > -REGRET;
		if (isTurned) this.setPage(this.page + (isForward ? 1 : -1));
		this.send(flight, isForward === isTurned ? 1 : 0, { isThrown: isTurned && towards > 0.5 });
	};
}
