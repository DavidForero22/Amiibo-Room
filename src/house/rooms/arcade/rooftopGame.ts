import { approach, clamp, lerp, randomBetween } from "../../engine/math";

/** Size of the game's world, in pixels. */
export const WORLD = { width: 200, height: 164, ground: 132 };
export const RUNNER = { x: 38, width: 12, height: 18, ducked: 10 };

const GRAVITY = 780;
const JUMP = 238;
/** It never stops going up, but less and less: `most` is never reached. `growth` is in seconds. */
const SPEED = { start: 88, most: 230, growth: 80 };
/** Seconds between one thing and the next, at first and at full speed: always enough to land and jump again. */
const PAUSE = { first: [0.95, 1.75], last: [0.8, 1.25] } as const;
/** A press just before landing still counts. */
const EARLY = 0.13;
/** Chimneys are a little smaller to the touch than to the eye. */
const MERCY = 2;
/** A tap ducks for this long, enough to go under the washing. */
const DUCK = 0.55;
/** Ducking in the air comes down this much faster. */
const DIVE = 3;
/** Bottom of the washing: too low to stand under it, and too tall to jump over. */
const HEM = 13;
/** The second thing on the way is washing, and there are never more than three alike in a row. */
const FIRST_WASHING = 1;
const MOST_ALIKE = 3;

export interface Chimney {
	x: number;
	width: number;
	height: number;
}

/** Clothes on a line, to go under. */
export interface Washing {
	x: number;
	width: number;
	/** Height of its lowest part. */
	hem: number;
}

/** What happened in one step, for the sounds. */
export type GameEvent = "jump" | "duck" | "crash";

/** Running over the rooftops: jump over the chimneys and duck under the washing. Knows nothing of drawing. */
export class RooftopGame {
	chimneys: Chimney[] = [];
	washing: Washing[] = [];
	/** Height above the roof. */
	height = 0;
	/** How far it has run. */
	distance = 0;
	isOver = false;
	private lift = 0;
	private pressed = 0;
	private speed = SPEED.start;
	private untilNext = 1.4;
	private ducking = 0;
	private isHeld = false;
	private wasDucking = false;
	private built = 0;
	/** Things of the same kind so far, one after another. */
	private alike = 0;
	private wasWashing = false;

	get score() {
		return Math.floor(this.distance / 20);
	}

	get isJumping() {
		return this.height > 0;
	}

	get isDucking() {
		return !this.isJumping && (this.isHeld || this.ducking > 0);
	}

	jump() {
		this.pressed = EARLY;
		this.isHeld = false;
		this.ducking = 0;
	}

	/** Until `rise`, and never less than a moment. */
	duck() {
		this.isHeld = true;
		this.ducking = DUCK;
		this.pressed = 0;
	}

	rise() {
		this.isHeld = false;
	}

	/** Nobody is at the controls. */
	playItself() {
		const isNear = ({ x, width }: Chimney | Washing) => x + width > RUNNER.x && x - RUNNER.x - RUNNER.width < this.speed * 0.13;
		if (this.isJumping) return;
		if (this.chimneys.some(isNear)) this.jump();
		else if (this.washing.some(isNear)) {
			this.duck();
			this.rise();
		}
	}

	step(dt: number): GameEvent[] {
		if (this.isOver) return [];
		const events: GameEvent[] = [];
		this.speed = approach(this.speed, SPEED.most, 1 / SPEED.growth, dt);
		const moved = this.speed * dt;
		this.distance += moved;

		if (this.pressed > 0 && !this.isJumping) {
			this.lift = JUMP;
			this.pressed = 0;
			events.push("jump");
		}
		this.pressed -= dt;
		const isDiving = this.isJumping && (this.isHeld || this.ducking > 0);
		this.lift -= GRAVITY * (isDiving ? DIVE : 1) * dt;
		this.height = Math.max(0, this.height + this.lift * dt);
		if (!this.isJumping) this.lift = 0;
		// Coming down does not use it up
		if (!this.isJumping) this.ducking -= dt;
		if (this.isDucking && !this.wasDucking) events.push("duck");
		this.wasDucking = this.isDucking;

		for (const thing of [...this.chimneys, ...this.washing]) thing.x -= moved;
		this.chimneys = this.chimneys.filter(({ x, width }) => x + width > -4);
		this.washing = this.washing.filter(({ x, width }) => x + width > -8);
		this.untilNext -= dt;
		if (this.untilNext <= 0) this.build();

		if (this.chimneys.some((chimney) => this.hits(chimney)) || this.washing.some((clothes) => this.runsInto(clothes))) {
			this.isOver = true;
			events.push("crash");
		}
		return events;
	}

	private build() {
		const isWashing = this.choose();
		const { first, last } = PAUSE;
		const haste = (this.speed - SPEED.start) / (SPEED.most - SPEED.start);
		this.untilNext = randomBetween(lerp(first[0], last[0], haste), lerp(first[1], last[1], haste));
		if (isWashing) return this.hang();
		const x = WORLD.width + 6;
		const height = randomBetween(12, 23);
		const width = randomBetween(10, clamp(this.speed / 7, 12, 22));
		this.chimneys.push({ x, width, height });
	}

	/** Is the next thing washing? */
	private choose() {
		const isAnother = this.alike >= MOST_ALIKE;
		const isWashing = this.built === FIRST_WASHING || (this.built > FIRST_WASHING && (isAnother ? !this.wasWashing : Math.random() < 0.45));
		this.alike = isWashing === this.wasWashing ? this.alike + 1 : 1;
		this.wasWashing = isWashing;
		this.built++;
		return isWashing;
	}

	private hang() {
		const x = WORLD.width + 10;
		const width = randomBetween(20, 34);
		this.washing.push({ x, width, hem: HEM });
		// Wide things take longer to go by
		this.untilNext += width / this.speed;
	}

	private hits(chimney: Chimney) {
		return isBeside(chimney) && this.height < chimney.height - MERCY;
	}

	private runsInto(washing: Washing) {
		const top = this.height + (this.isDucking ? RUNNER.ducked : RUNNER.height);
		return isBeside(washing) && top > washing.hem + MERCY;
	}
}

const isBeside = ({ x, width }: Chimney | Washing) =>
	x + MERCY < RUNNER.x + RUNNER.width && x + width - MERCY > RUNNER.x;
