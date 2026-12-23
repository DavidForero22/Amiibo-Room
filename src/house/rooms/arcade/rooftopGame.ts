import { clamp, randomBetween } from "../../engine/math";

/** Size of the game's world, in pixels. */
export const WORLD = { width: 200, height: 164, ground: 132 };
export const RUNNER = { x: 38, width: 12, height: 18 };

const GRAVITY = 780;
const JUMP = 238;
const SPEED = { start: 88, most: 175, perSecond: 2.1 };
/** Seconds between one chimney and the next: always enough to land and jump again. */
const PAUSE = { min: 0.95, max: 1.75 };
/** A press just before landing still counts. */
const EARLY = 0.13;
/** Chimneys are a little smaller to the touch than to the eye. */
const MERCY = 2;
const STAR_POINTS = 10;

export interface Chimney {
	x: number;
	width: number;
	height: number;
}

export interface Star {
	x: number;
	y: number;
}

/** What happened in one step, for the sounds. */
export type GameEvent = "jump" | "star" | "crash";

/** Running over the rooftops: one button, to jump over the chimneys. Knows nothing of drawing. */
export class RooftopGame {
	chimneys: Chimney[] = [];
	stars: Star[] = [];
	/** Height above the roof. */
	height = 0;
	/** How far it has run. */
	distance = 0;
	isOver = false;
	private rise = 0;
	private pressed = 0;
	private speed = SPEED.start;
	private untilNext = 1.4;
	/** Stars it has picked up. */
	caught = 0;

	get score() {
		return Math.floor(this.distance / 20) + this.caught * STAR_POINTS;
	}

	get isJumping() {
		return this.height > 0;
	}

	press() {
		this.pressed = EARLY;
	}

	/** When it plays by itself: is it time to jump? */
	get shouldJump() {
		const next = this.chimneys.find(({ x, width }) => x + width > RUNNER.x);
		return !this.isJumping && next !== undefined && next.x - RUNNER.x - RUNNER.width < this.speed * 0.13;
	}

	step(dt: number): GameEvent[] {
		if (this.isOver) return [];
		const events: GameEvent[] = [];
		this.speed = Math.min(SPEED.most, this.speed + SPEED.perSecond * dt);
		const moved = this.speed * dt;
		this.distance += moved;

		if (this.pressed > 0 && !this.isJumping) {
			this.rise = JUMP;
			this.pressed = 0;
			events.push("jump");
		}
		this.pressed -= dt;
		this.rise -= GRAVITY * dt;
		this.height = Math.max(0, this.height + this.rise * dt);
		if (!this.isJumping) this.rise = 0;

		for (const thing of [...this.chimneys, ...this.stars]) thing.x -= moved;
		this.chimneys = this.chimneys.filter(({ x, width }) => x + width > -4);
		this.untilNext -= dt;
		if (this.untilNext <= 0) this.build();

		const caught = this.stars.filter((star) => this.touchesStar(star));
		this.stars = this.stars.filter((star) => star.x > -8 && !caught.includes(star));
		this.caught += caught.length;
		if (caught.length) events.push("star");

		if (this.chimneys.some((chimney) => this.hits(chimney))) {
			this.isOver = true;
			events.push("crash");
		}
		return events;
	}

	private build() {
		const x = WORLD.width + 6;
		const height = randomBetween(12, 23);
		const width = randomBetween(10, clamp(this.speed / 7, 12, 22));
		this.chimneys.push({ x, width, height });
		if (Math.random() < 0.55) this.stars.push({ x: x + width / 2, y: height + 18 });
		this.untilNext = randomBetween(PAUSE.min, PAUSE.max);
	}

	private hits({ x, width, height }: Chimney) {
		const isBeside = x + MERCY < RUNNER.x + RUNNER.width && x + width - MERCY > RUNNER.x;
		return isBeside && this.height < height - MERCY;
	}

	private touchesStar({ x, y }: Star) {
		return Math.abs(x - RUNNER.x - RUNNER.width / 2) < 13 && Math.abs(y - this.height - RUNNER.height / 2) < 16;
	}
}
