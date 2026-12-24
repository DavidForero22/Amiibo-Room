import { Raycaster, Vector2, type Intersection } from "three";
import type { Hand } from "../figures/Hand";
import type { Carry } from "../HouseEngine";
import type { Item } from "../Item";
import type { LiveRoom } from "../LiveRoom";
import { clamp, vec } from "../math";
import { touchableItem, type Touchable } from "../Outline";
import type { GameControls } from "./game";
import type { Gesture } from "./Gesture";
import { keepNextTap } from "./keepNextTap";

const DRAG_THRESHOLD = 6;
/** A finger covers what it holds: carry it this many pixels above. */
const FINGER_LIFT = 56;
/** Fingers miss small things: also look this far around, for a 44 px target. */
const FINGER_REACH = 22;
const EDGE = 52;
const THROW_SPEED = 7;

export interface PointerContext {
	canvas: HTMLCanvasElement;
	room: LiveRoom;
	hand: Hand;
	/** False while something is being presented. */
	isEnabled: () => boolean;
	gesture: () => Gesture | null;
	/** While a game is on, touching anywhere is its button. */
	game: () => GameControls | null;
	onTapItem: (item: Item) => void;
	/** Things are moved with two taps: one picks up and the other lets go. */
	isTapping: () => boolean;
	/** Something was picked up with a tap. */
	onTapHold: (item: Item) => void;
	/** It was left where the second tap was. */
	onTapPlaced: (item: Item) => void;
	onCarry: (carry: Carry) => void;
	/** @returns whether something of the page was there. */
	onDrop: (carry: Carry) => boolean;
	/** Tapping a figure keeps it: the one that would go is lit up. */
	isKeeping: () => boolean;
	highlight: (item: Item | null) => void;
	/** What the mouse could act on, to outline it. */
	hover: (target: Touchable | null) => void;
}

interface Press {
	id: number;
	x: number;
	y: number;
	isTouch: boolean;
	item?: Item;
	tap?: () => void;
	touchable?: Touchable;
	/** The second tap: it says where to leave what is in the hand. */
	places?: boolean;
	moved: boolean;
	lastX: number;
}

/** Mouse and touch: pick up, carry, throw, tap and slide. */
export class PointerInput {
	private readonly context: PointerContext;
	private readonly ray = new Raycaster();
	private readonly listeners = new AbortController();
	private press?: Press;
	/** Picked up with a tap, until it is let go in any way. */
	private tapped: Item | null = null;
	private trail: { time: number; x: number; y: number }[] = [];

	constructor(context: PointerContext) {
		this.context = context;
		const { canvas } = context;
		const { signal } = this.listeners;
		// Capture: it must decide before the camera controls see the event
		canvas.addEventListener("pointerdown", this.onDown, { capture: true, signal });
		canvas.addEventListener("wheel", this.onWheel, { capture: true, passive: false, signal });
		canvas.addEventListener("pointerleave", () => context.hover(null), { signal });
		window.addEventListener("pointermove", this.onMove, { signal });
		window.addEventListener("pointerup", this.onUp, { signal });
		window.addEventListener("pointercancel", this.onUp, { signal });
		signal.addEventListener("abort", keepNextTap(canvas));
	}

	/** Near the edges the view keeps moving even if the pointer does not. */
	update(dt: number) {
		const { hand, canvas, room } = this.context;
		const last = this.trail.at(-1);
		if (!this.press || !hand.held || !last || !room.camera.slides) return;
		const x = last.x - canvas.getBoundingClientRect().left;
		const direction = x < EDGE ? -1 : x > canvas.clientWidth - EDGE ? 1 : 0;
		if (!direction) return;
		room.camera.pushSideways(direction, dt);
		this.aimHand(last.x, last.y);
	}

	private get isTapHolding() {
		return this.tapped !== null && this.context.hand.held === this.tapped;
	}

	/** Leaves something new where the window was pointed at. If the hand is busy, it stays where it is. */
	place(item: Item, x: number, y: number) {
		const { hand } = this.context;
		if (hand.held) return;
		hand.pick(item);
		this.point(x, y);
		hand.aim(this.ray);
		// Goes there at once: it comes from outside the room
		hand.update(1);
		hand.release();
	}

	dispose() {
		this.listeners.abort();
	}

	private readonly onDown = (event: PointerEvent) => {
		const { canvas, isEnabled } = this.context;
		const gesture = this.context.gesture();
		if (gesture) {
			gesture.press(event.clientX);
			canvas.setPointerCapture(event.pointerId);
			return event.stopImmediatePropagation();
		}
		const game = this.context.game();
		if (game) {
			this.point(event.clientX, event.clientY);
			game.press(this.ray);
			// The button keeps the focus, for the keyboard
			event.preventDefault();
			return event.stopImmediatePropagation();
		}
		if (!isEnabled()) return event.stopImmediatePropagation();
		if (this.press) return;

		const isTouch = event.pointerType === "touch";
		if (this.isTapHolding) {
			this.press = {
				id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, isTouch, moved: false, places: true,
			};
			this.trail = [];
			canvas.setPointerCapture(event.pointerId);
			return event.stopImmediatePropagation();
		}
		const found = this.find(event.clientX, event.clientY, isTouch);
		this.press = {
			id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, isTouch, moved: false, ...found,
		};
		this.trail = [];
		if (found.item) {
			canvas.setPointerCapture(event.pointerId);
			event.stopImmediatePropagation();
		}
	};

	private readonly onMove = (event: PointerEvent) => {
		const { hand, room, canvas, isEnabled } = this.context;
		const gesture = this.context.gesture();
		if (gesture) return gesture.move(event.clientX, canvas.clientWidth);

		const { press } = this;
		if (!press) {
			if (event.pointerType !== "mouse") return;
			const game = this.context.game();
			if (game) {
				this.point(event.clientX, event.clientY);
				canvas.style.cursor = event.target === canvas && game.point(this.ray) ? "pointer" : "";
				return;
			}
			if (this.isTapHolding) {
				if (event.target === canvas) this.aimHand(event.clientX, event.clientY);
				canvas.style.cursor = "grabbing";
				return;
			}
			if (event.target === canvas && isEnabled()) this.showCursor(event);
			else {
				this.context.hover(null);
				if (this.context.isKeeping()) this.context.highlight(null);
			}
			return;
		}
		if (event.pointerId !== press.id) return;
		if (!press.moved && Math.hypot(event.clientX - press.x, event.clientY - press.y) > DRAG_THRESHOLD) {
			press.moved = true;
			this.context.hover(null);
			if (press.item && !hand.held && !this.context.isTapping()) {
				hand.pick(press.item);
				canvas.style.cursor = "grabbing";
			}
		}
		if (press.moved) this.remember(event);
		if (press.item) {
			this.aimHand(event.clientX, event.clientY);
			const carry = this.carryAt(event);
			if (carry) this.context.onCarry(carry);
		}
		else if (press.moved && isEnabled()) room.camera.slide(press.lastX - event.clientX);
		press.lastX = event.clientX;
	};

	private readonly onUp = (event: PointerEvent) => {
		const { hand, room, canvas, onTapItem } = this.context;
		this.context.gesture()?.lift();
		const { press } = this;
		if (!press || event.pointerId !== press.id) return;
		this.press = undefined;
		canvas.style.cursor = "";
		const cancelled = event.type === "pointercancel";

		if (press.places) {
			// The hand may have been emptied meanwhile, or the finger slid the room
			if (press.moved) room.camera.settleSlide(-this.speed().x);
			else if (!cancelled && this.isTapHolding) this.leaveAt(event.clientX, event.clientY);
			return;
		}

		if (press.item && hand.held) {
			const carry = cancelled ? undefined : this.carryAt(event);
			const velocity = cancelled ? undefined : this.throwVelocity(press.item);
			if (carry && this.context.onDrop(carry)) hand.cancel();
			else if (velocity) hand.throw(velocity);
			else hand.release();
		} else if (press.moved) {
			room.camera.settleSlide(-this.speed().x);
		} else if (!cancelled) {
			if (!press.item) press.tap?.();
			else if (this.context.isTapping() && !this.context.isKeeping()) this.takeWithTap(press.item);
			else onTapItem(press.item);
		}
	};

	private takeWithTap(item: Item) {
		const { hand, onTapHold } = this.context;
		hand.pick(item);
		if (hand.held !== item) return;
		this.tapped = item;
		onTapHold(item);
	}

	private leaveAt(x: number, y: number) {
		const { hand, onTapPlaced } = this.context;
		const item = this.tapped!;
		this.tapped = null;
		this.point(x, y);
		hand.aim(this.ray);
		const isHandedOver = hand.receiver !== undefined;
		// With nothing below it falls from there, not from where it was
		if (!hand.surface) hand.update(1);
		hand.release();
		if (!isHandedOver) onTapPlaced(item);
	}

	private carryAt({ clientX: x, clientY: y }: PointerEvent): Carry | undefined {
		const figure = this.context.hand.held?.figure;
		return figure && { figure, x, y };
	}

	private readonly onWheel = (event: WheelEvent) => {
		if (!this.context.hand.held) return;
		event.stopImmediatePropagation();
		event.preventDefault();
		this.context.hand.turn(Math.sign(event.deltaY) * 0.26);
	};

	/** What is under the pointer: something loose, something to tap, or nothing. */
	private find(x: number, y: number, isTouch: boolean): Pick<Press, "item" | "tap"> {
		const exact = this.findAt(x, y);
		if (!isTouch || exact.item || exact.tap) return exact;
		for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
			const near = this.findAt(x + dx * FINGER_REACH, y + dy * FINGER_REACH);
			if (near.item || near.tap) return near;
		}
		return exact;
	}

	private findAt(x: number, y: number): Pick<Press, "item" | "tap" | "touchable"> {
		const { room } = this.context;
		this.point(x, y);
		const loose = room.items.filter((item) => !item.isGuided).map((item) => item.mesh);
		const item: Intersection | undefined = this.ray.intersectObjects(loose, true)[0];
		const fixed: Intersection | undefined = this.ray.intersectObjects(room.obstacles, false)[0];
		if (item && (!fixed || item.distance < fixed.distance + 0.02)) return { item: item.object.userData.item as Item };
		const { tap, touchable } = (fixed?.object.userData ?? {}) as Pick<Press, "tap" | "touchable">;
		return { tap, touchable };
	}

	private showCursor({ clientX, clientY }: PointerEvent) {
		const { item, tap, touchable } = this.findAt(clientX, clientY);
		const { canvas, isKeeping, highlight, hover } = this.context;
		hover(item ? touchableItem(item) : touchable ?? null);
		const wouldKeep = isKeeping() && item?.figure !== undefined;
		if (isKeeping()) highlight(wouldKeep ? item! : null);
		canvas.style.cursor = wouldKeep ? "pointer" : item ? "grab" : tap ? "pointer" : "";
	}

	private aimHand(x: number, y: number) {
		const { hand } = this.context;
		if (!hand.held) return;
		this.point(x, this.press?.isTouch ? y - FINGER_LIFT : y);
		hand.aim(this.ray);
	}

	private point(x: number, y: number) {
		const { left, top, width, height } = this.context.canvas.getBoundingClientRect();
		const spot = new Vector2(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2);
		this.ray.setFromCamera(spot, this.context.room.camera.camera);
	}

	private remember({ clientX, clientY }: PointerEvent) {
		this.trail.push({ time: performance.now(), x: clientX, y: clientY });
		if (this.trail.length > 12) this.trail.shift();
	}

	/** Pointer speed in the last moments, in pixels per second. */
	private speed() {
		const now = performance.now();
		const first = this.trail.find(({ time }) => now - time < 90);
		const last = this.trail.at(-1);
		if (!first || !last || last.time - first.time < 8 || now - last.time > 60) return { x: 0, y: 0 };
		const seconds = (last.time - first.time) / 1000;
		return { x: (last.x - first.x) / seconds, y: (last.y - first.y) / seconds };
	}

	/** @returns nothing if it was let go slowly. */
	private throwVelocity(item: Item) {
		const { camera } = this.context.room;
		const scale = camera.worldPerPixel(item.position);
		const speed = this.speed();
		const sideways = speed.x * scale;
		const upwards = -speed.y * scale;
		if (Math.hypot(sideways, upwards) < THROW_SPEED) return undefined;

		const { quaternion } = camera.camera;
		const right = vec(1, 0, 0).applyQuaternion(quaternion);
		const forward = vec(0, 0, -1).applyQuaternion(quaternion).setY(0).normalize();
		return right
			.multiplyScalar(sideways * 0.8)
			.add(vec(0, Math.max(upwards * 0.55, 1.5), 0))
			.addScaledVector(forward, clamp(upwards, 0, Infinity) * 0.55 + upwards * 0.1);
	}
}
