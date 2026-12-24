import type { TextKey } from "../text";

export interface GestureRequest {
	label: TextKey;
	hint: TextKey;
	/** Screen widths of dragging needed to finish. */
	effort: number;
	/** Called as it advances, from 0 to 1. */
	onStep: (progress: number) => void;
}

/** Seconds of holding the button that do the same as dragging. */
const HOLD_SECONDS = 3.8;

/**
 * Something done little by little: dragging sideways or, for those who cannot
 * or prefer not to, holding a button.
 */
export class Gesture {
	readonly request: GestureRequest;
	holding = false;
	private readonly finish: (done: boolean) => void;
	private progress = 0;
	private lastX: number | null = null;

	constructor(request: GestureRequest, finish: (done: boolean) => void) {
		this.request = request;
		this.finish = finish;
	}

	press(x: number) {
		this.lastX = x;
	}

	move(x: number, screenWidth: number) {
		if (this.lastX === null) return;
		const travel = Math.abs(x - this.lastX);
		this.lastX = x;
		this.advance(travel / (Math.min(screenWidth, 900) * this.request.effort));
	}

	lift() {
		this.lastX = null;
	}

	/** Does all that is left at once. */
	complete() {
		this.advance(1);
	}

	cancel() {
		this.finish(false);
	}

	update(dt: number) {
		if (this.holding) this.advance(dt / HOLD_SECONDS);
		return this.progress;
	}

	private advance(amount: number) {
		if (this.progress >= 1) return;
		this.progress = Math.min(1, this.progress + amount);
		this.request.onStep(this.progress);
		if (this.progress >= 1) this.finish(true);
	}
}
