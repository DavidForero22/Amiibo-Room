import { Vector3 } from "three";
import type { Hand } from "../figures/Hand";
import type { Figure } from "../figures/figure";
import type { Item } from "../Item";
import type { LiveRoom } from "../LiveRoom";
import { vec } from "../math";
import { findPlace, keepInside } from "../surfaces";
import type { TextKey, TextParams } from "../text";

const STEP = 0.4;
const THROW = 13;
const ARROWS: Record<string, readonly [number, number]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
};

const isKeepKey = ({ key, ctrlKey, metaKey }: KeyboardEvent) => key.toLowerCase() === "g" && !ctrlKey && !metaKey;

export interface KeyboardContext {
	canvas: HTMLCanvasElement;
	room: LiveRoom;
	hand: Hand;
	isEnabled: () => boolean;
	highlight: (item: Item | null) => void;
	showName: (item: Item) => void;
	say: (key: TextKey, params?: TextParams) => void;
	/** Puts it in the drawer. */
	keep: (figure: Figure) => void;
	/** Choosing a figure keeps it instead of picking it up. */
	isKeeping: () => boolean;
}

/** Everything that is dragged with the mouse can also be done from the keyboard. */
export class KeyboardInput {
	private readonly context: KeyboardContext;
	private readonly listeners = new AbortController();
	private selected?: Item;
	/** Holding something picked up from here, not with the pointer. */
	private carrying = false;
	/** Where the carried figure is aimed. */
	private readonly spot = new Vector3();

	constructor(context: KeyboardContext) {
		this.context = context;
		const { signal } = this.listeners;
		context.canvas.addEventListener("keydown", this.onKey, { signal });
		context.canvas.addEventListener("blur", this.onBlur, { signal });
	}

	dispose() {
		this.listeners.abort();
	}

	private readonly onKey = (event: KeyboardEvent) => {
		if (!this.context.isEnabled()) return;
		this.context.room.sound.wake();
		this.carrying &&= this.context.hand.held !== null;
		if (this.carrying ? this.whileCarrying(event) : this.whileChoosing(event)) event.preventDefault();
	};

	private readonly onBlur = () => {
		if (this.carrying) this.context.hand.cancel();
		this.carrying = false;
		this.context.highlight(null);
	};

	private whileChoosing(event: KeyboardEvent): boolean {
		const { key } = event;
		const { room, hand, highlight, showName, say, keep, isKeeping } = this.context;
		const { figures } = room;
		const isThere = this.selected !== undefined && figures.includes(this.selected);
		const isChosen = key === "Enter" || key === " ";
		if (ARROWS[key] && figures.length) {
			const [x, y] = ARROWS[key];
			const current = this.selected ? figures.indexOf(this.selected) : -1;
			const next = current < 0 ? 0 : current + (x + y);
			this.selected = figures[(next + figures.length) % figures.length];
			highlight(this.selected);
			showName(this.selected);
			say("house.say.selected", { name: this.selected.figure!.name });
			return true;
		}
		if (isThere && (isKeepKey(event) || (isChosen && isKeeping()))) {
			keep(this.selected!.figure!);
			return true;
		}
		if (isChosen && isThere && this.selected) {
			highlight(null);
			hand.pick(this.selected);
			this.spot.copy(this.selected.position);
			this.carrying = true;
			say("house.say.held", { name: this.selected.figure!.name });
			return true;
		}
		return false;
	}

	private whileCarrying(event: KeyboardEvent): boolean {
		const { key } = event;
		const { hand, say, keep } = this.context;
		const name = hand.held?.figure?.name ?? "";
		if (ARROWS[key]) this.move(...ARROWS[key]);
		else if (key === "PageUp" || key === "PageDown") this.changeSurface(key === "PageUp" ? 1 : -1);
		else if (key === "Enter" || key === " ") {
			const isHandedOver = hand.receiver !== undefined;
			hand.release();
			if (!isHandedOver) say("house.say.placed", { name });
		} else if (key.toLowerCase() === "t") {
			const { camera } = this.context.room.camera;
			hand.throw(vec(0, 0, -1).applyQuaternion(camera.quaternion).setY(0.45).normalize().multiplyScalar(THROW));
			say("house.say.thrown", { name });
		} else if (isKeepKey(event) && hand.held?.figure) keep(hand.held.figure);
		else if (key === "Escape") hand.cancel();
		else return false;
		return true;
	}

	private move(x: number, z: number) {
		const { hand, room } = this.context;
		const surface = hand.surface ?? room.surfaces[0];
		const { quaternion } = room.camera.camera;
		const right = vec(1, 0, 0).applyQuaternion(quaternion).setY(0).normalize();
		const towards = vec(0, 0, 1).applyQuaternion(quaternion).setY(0).normalize();
		this.spot.addScaledVector(right, x * STEP).addScaledVector(towards, z * STEP);
		hand.aimAt(surface, keepInside(surface, this.spot, hand.held!.foot));
	}

	/** Goes through the surfaces by height and then through what takes figures, such as doors. */
	private changeSurface(direction: number) {
		const { hand, room, say } = this.context;
		const byHeight = [...room.surfaces].sort((a, b) => a.y - b.y || a.left - b.left);
		const goals = [...byHeight, ...room.receivers.filter((receiver) => receiver.accepts(hand.held!))];
		const aimed = hand.receiver ?? hand.surface;
		const current = aimed ? goals.indexOf(aimed) : 0;
		const goal = goals[(current + direction + goals.length) % goals.length];
		if ("take" in goal) {
			hand.aimAtReceiver(goal);
			return say("house.say.over", { name: room.text(goal.label) });
		}
		const surface = goal;
		this.spot.set((surface.left + surface.right) / 2, surface.y, (surface.back + surface.front) / 2);
		hand.aimAt(surface, findPlace(surface, this.spot, hand.held!, room.items));
	}
}
