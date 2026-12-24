import { clamp, easeInOut, linear, type Easing } from "./math";

interface Tween {
	elapsed: number;
	duration: number;
	apply: (progress: number) => void;
	ease: Easing;
	done: () => void;
}

/** Timed animations, driven by the engine's own clock so they pause with it. */
export class Tweens {
	reducedMotion = false;
	/** Everything ends as soon as it starts, until `endSkip`. */
	private skipping = false;
	private readonly running = new Set<Tween>();

	get active() {
		return this.running.size > 0;
	}

	get isSkipping() {
		return this.skipping;
	}

	/** Calls `apply` from 0 to 1 over `duration` seconds. Resolves at the end. */
	run(duration: number, apply: (progress: number) => void, ease: Easing = easeInOut): Promise<void> {
		if (this.skipping) {
			apply(ease(1));
			return Promise.resolve();
		}
		return new Promise((done) => {
			this.running.add({
				elapsed: 0,
				duration: this.reducedMotion ? Math.min(duration, 0.25) : duration,
				apply,
				ease,
				done,
			});
		});
	}

	/** Resolves after `seconds`, also with reduced motion: time to look is not movement. */
	wait(seconds: number): Promise<void> {
		if (this.skipping) return Promise.resolve();
		return new Promise((done) => {
			this.running.add({ elapsed: 0, duration: seconds, apply: () => {}, ease: linear, done });
		});
	}

	update(dt: number) {
		for (const tween of [...this.running]) {
			tween.elapsed += dt;
			const t = clamp(tween.elapsed / tween.duration, 0, 1);
			tween.apply(tween.ease(t));
			if (t >= 1) {
				this.running.delete(tween);
				tween.done();
			}
		}
	}

	/** Takes everything to its end at once, and whatever follows as well. */
	skip() {
		this.skipping = true;
		for (const tween of [...this.running]) {
			this.running.delete(tween);
			tween.apply(tween.ease(1));
			tween.done();
		}
	}

	endSkip() {
		this.skipping = false;
	}

	clear() {
		this.running.clear();
	}
}
