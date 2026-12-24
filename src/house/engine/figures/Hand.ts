import { Euler, Mesh, MeshBasicMaterial, Quaternion, RingGeometry, type Raycaster, type Vector3 } from "three";
import type { Item } from "../Item";
import type { LiveRoom, Receiver } from "../LiveRoom";
import { clamp, UP, vec } from "../math";
import { findPlace, type Surface } from "../surfaces";
import type { TextKey, TextParams } from "../text";

const MAX_THROW = 19;
/** Without a pointer to give it speed. */
const THROW_AHEAD = 13;
const RING = { place: 0xffffff, swap: 0xffc21a, stack: 0x8ff0c8 };
/** Held this long over another figure, it goes on its head instead of taking its place. */
const STACK_SECONDS = 1.3;

export interface HandEvents {
	/** Lights up a figure, or none. */
	highlight: (item: Item | null) => void;
	say: (key: TextKey, params?: TextParams) => void;
	/** Something was picked up or let go. */
	change: (held: Item | null) => void;
}

interface Hold {
	item: Item;
	from: Vector3;
	/** Its angle before picking it up, to give it back on cancel. */
	facing: number;
	/** Extra turn asked for with the wheel. */
	turn: number;
	target: Vector3;
	surface?: Surface;
	swap?: Item;
	/** Since when it is over that figure. */
	swapSince: number;
	/** Something flat it will be left on. */
	base?: Item;
	/** The object that will take it, such as a door. */
	receiver?: Receiver;
}

/** Picks things up and lets them go: placing, swapping and throwing. */
export class Hand {
	private hold?: Hold;
	private readonly ring: Mesh<RingGeometry, MeshBasicMaterial>;
	private readonly room: LiveRoom;
	private readonly events: HandEvents;

	constructor(room: LiveRoom, events: HandEvents) {
		this.room = room;
		this.events = events;
		const { materials } = room;
		this.ring = new Mesh(
			materials.keep(new RingGeometry(0.8, 1, 48).rotateX(-Math.PI / 2)),
			materials.keep(new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }))
		);
		this.ring.visible = false;
		this.ring.renderOrder = 3;
		room.group.add(this.ring);
	}

	get held() {
		return this.hold?.item ?? null;
	}

	get surface() {
		return this.hold?.surface;
	}

	get receiver() {
		return this.hold?.receiver;
	}

	pick(item: Item) {
		if (this.hold || item.isRemoved) return;
		item.cancelFlight();
		item.isHeld = true;
		item.wasCarried = true;
		item.guide(true);
		this.hold = {
			item,
			from: item.position.clone(),
			facing: item.isUpright ? item.facing : this.room.facingFrom(item.position),
			turn: 0,
			swapSince: 0,
			target: item.position.clone(),
			surface: this.room.surfaceBelow(item.position, 0.1),
		};
		this.room.camera.hold(true);
		this.room.sound.pickUp();
		this.events.change(item);
	}

	turn(angle: number) {
		if (this.hold) this.hold.turn += angle;
	}

	/** Aims with the pointer: over a figure to swap, over a surface to place. */
	aim(ray: Raycaster) {
		const { hold, room } = this;
		if (!hold) return;
		const obstacle = ray.intersectObjects(room.obstacles, false)[0];
		const others = room.items.filter((other) => other !== hold.item && !other.isGuided);
		const hit = ray.intersectObjects(others.map(({ mesh }) => mesh), true)[0];
		const over = hit && (!obstacle || hit.distance < obstacle.distance + 0.2) ? (hit.object.userData.item as Item) : undefined;

		if (over?.figure && hold.item.figure) return this.aimSwap(over);
		if (over?.isFlat) return this.aimAtBase(over);
		this.setSwap(undefined);
		hold.base = undefined;
		const receiver = obstacle?.object.userData.receiver as Receiver | undefined;
		if (receiver?.accepts(hold.item)) return this.aimAtReceiver(receiver);
		hold.receiver = undefined;
		if (!obstacle) {
			hold.surface = this.floorBefore(ray);
			if (hold.surface) return;
			ray.ray.at(room.camera.camera.position.distanceTo(hold.from) * 0.95, hold.target);
			return;
		}

		const normal = obstacle.face!.normal.clone().transformDirection(obstacle.object.matrixWorld);
		const { surface, point } = this.surfaceNear(obstacle.point, normal);
		hold.surface = surface;
		if (surface) hold.target = findPlace(surface, point, hold.item, room.items);
		else {
			// Nothing to stand on: it floats a little closer, clear of what is behind
			const closer = room.camera.camera.position.clone().sub(point).setLength(0.8);
			hold.target = point.add(closer).setY(point.y - hold.item.height * 0.4);
		}
	}

	/** Aims at an object that takes it. */
	aimAtReceiver(receiver: Receiver) {
		const { hold } = this;
		if (!hold) return;
		if (hold.receiver !== receiver) this.room.sound.tick();
		this.setSwap(undefined);
		hold.base = undefined;
		hold.receiver = receiver;
		hold.surface = undefined;
		hold.target = receiver.point.clone();
	}

	/** Aims without a pointer: at a spot of a surface. */
	aimAt(surface: Surface, point: Vector3) {
		const { hold, room } = this;
		if (!hold) return;
		hold.surface = surface;
		hold.receiver = undefined;
		hold.base = undefined;
		const over = room.items.find(
			(other) => (other.figure || other.isFlat) && other !== hold.item && Math.abs(other.position.y - surface.y) < 0.3 &&
				Math.hypot(other.position.x - point.x, other.position.z - point.z) < 0.42
		);
		if (over?.isFlat) return this.aimAtBase(over);
		if (over && hold.item.figure) return this.aimSwap(over);
		this.setSwap(undefined);
		hold.target = point.clone().setY(surface.y);
	}

	/** Lets go gently: hands it over, swaps or stands where it is aimed. */
	release() {
		const hold = this.letGo();
		if (!hold) return;
		const { item, swap, base, surface, target, receiver } = hold;
		if (receiver) {
			if (!receiver.take(item)) void item.flyTo(hold.from, hold.facing);
			return;
		}
		if (base && !base.isRemoved) return void (base.kind === "cushion" && item.figure ? this.layDown(hold, base) : this.stack(hold, base));
		if (swap && !swap.isRemoved) return this.isStacking(hold) ? void this.stack(hold, swap) : this.swapPlaces(hold, swap);
		if (surface) {
			const spot = target.clone().setY(surface.y + item.below + 0.01);
			void item.flyTo(spot, this.facingAt(spot, hold), { duration: 0.13, arc: 0 });
		}
	}

	throw(velocity: Vector3) {
		const hold = this.letGo();
		if (!hold) return;
		if (velocity.length() > MAX_THROW) velocity.setLength(MAX_THROW);
		const speed = velocity.length();
		hold.item.body.setLinvel(velocity, true);
		const spin = vec(velocity.z, (Math.random() * 2 - 1) * speed, -velocity.x).multiplyScalar(0.55);
		hold.item.body.setAngvel(spin, true);
		hold.item.wasThrown = true;
		hold.item.thrown = { by: "hand", from: hold.item.position.clone() };
		this.room.sound.whoosh(speed);
	}

	/** Throws it to the back of the room. */
	throwAhead() {
		const { quaternion } = this.room.camera.camera;
		this.throw(vec(0, 0, -1).applyQuaternion(quaternion).setY(0.45).normalize().multiplyScalar(THROW_AHEAD));
	}

	/** Puts it back where it was. */
	cancel() {
		const hold = this.letGo();
		if (hold) void hold.item.flyTo(hold.from, hold.facing);
	}

	update(dt: number) {
		const { hold, room } = this;
		if (!hold) return;
		const { item, target, surface, swap, base } = hold;

		// Follows the pointer with a little delay, leaning as it moves
		const goal = target.clone();
		if (surface && !swap) goal.y += item.below + 0.18;
		const before = item.position.clone();
		const position = before.clone().lerp(goal, 1 - Math.exp(-22 * dt));
		const speed = position.clone().sub(before).divideScalar(Math.max(dt, 0.004));
		const lean = new Quaternion().setFromEuler(
			new Euler(clamp(speed.z * 0.035, -0.6, 0.6), 0, clamp(-speed.x * 0.035, -0.6, 0.6))
		);
		const facing = new Quaternion().setFromAxisAngle(UP, this.facingAt(position, hold));
		item.put(position, item.rotation.clone().slerp(lean.multiply(facing), 1 - Math.exp(-14 * dt)));

		const below = swap || base ? undefined : surface ?? room.surfaceBelow(position);
		this.ring.visible = Boolean(swap || base || below);
		if (swap) {
			const size = swap.foot * (1.5 + Math.sin(room.time * 9) * 0.1);
			const isStacking = this.isStacking(hold);
			if (isStacking && !this.isStacking(hold, room.time - dt)) room.sound.tick();
			const { y } = swap.position;
			this.drawRing(swap.position, isStacking ? y + swap.above : y, size, isStacking ? RING.stack : RING.swap, 1);
		} else if (base) {
			this.drawRing(base.position, base.position.y + base.above, base.foot * 1.1, RING.stack, 1);
		} else if (below) {
			this.drawRing(position, below.y, item.foot * 1.1, RING.place, surface ? 0.95 : 0.4);
		}
	}

	private drawRing({ x, z }: Vector3, y: number, size: number, color: number, opacity: number) {
		this.ring.position.set(x, y + 0.02, z);
		this.ring.scale.set(size, 1, size);
		this.ring.material.color.set(color);
		this.ring.material.opacity = opacity;
	}

	private facingAt(point: Vector3, { item, facing, turn }: Hold) {
		return (item.figure ? this.room.facingFrom(point) : facing) + turn;
	}

	private letGo(): Hold | undefined {
		const { hold } = this;
		if (!hold) return undefined;
		this.hold = undefined;
		hold.item.isHeld = false;
		hold.item.guide(false);
		this.ring.visible = false;
		this.events.highlight(null);
		this.room.camera.hold(false);
		this.events.change(null);
		return hold;
	}

	/** It has been over that figure long enough. */
	private isStacking({ swapSince }: Hold, now = this.room.time) {
		return now - swapSince > STACK_SECONDS;
	}

	/** Leaves it on top of another. On a head it stays like a house of cards: until something moves it. */
	private async stack({ item, turn }: Hold, base: Item) {
		const { x, y, z } = base.position;
		const facing = base.figure ? base.facing : this.room.facingFrom(base.position) + turn;
		const steady = this.room.figures.filter((figure) => figure !== item && figure.isResting);
		await item.flyTo(vec(x, y + base.above + item.below + 0.01, z), facing, { duration: 0.16, arc: 0.05 });
		if (!base.isUpright || !steady.includes(base)) return;
		for (const figure of [item, ...steady]) if (!figure.isGuided && !figure.isRemoved) figure.sleep();
	}

	/** Puts a figure to bed, with its feet towards the person. */
	private layDown({ item }: Hold, bed: Item) {
		const { x, y, z } = bed.position;
		const facing = this.room.facingFrom(bed.position);
		const feet = vec(x, y + bed.above + item.foot, z).add(vec(Math.sin(facing), 0, Math.cos(facing)).multiplyScalar(0.2));
		return item.flyTo(feet, facing, { duration: 0.3, arc: 0.2, isLying: true });
	}

	/** Aims at something flat, to leave it there. */
	private aimAtBase(over: Item) {
		const hold = this.hold!;
		this.setSwap(undefined);
		hold.receiver = undefined;
		hold.surface = undefined;
		hold.base = over;
		hold.target = over.position.clone().setY(over.position.y + over.above + hold.item.below + 0.2);
	}

	private aimSwap(over: Item) {
		const hold = this.hold!;
		hold.receiver = undefined;
		hold.base = undefined;
		this.setSwap(over);
		hold.target = over.position.clone().setY(over.position.y + over.height + 0.25);
	}

	private setSwap(over: Item | undefined) {
		const hold = this.hold!;
		if (hold.swap === over) return;
		hold.swap = over;
		hold.swapSince = this.room.time;
		this.events.highlight(over ?? null);
		if (over) this.room.sound.tick();
	}

	private swapPlaces({ item, from }: Hold, other: Item) {
		const { room } = this;
		const stand = (point: Vector3) => {
			const spot = point.clone();
			const surface = room.surfaceBelow(vec(spot.x, spot.y + 0.3, spot.z), 0.1);
			if (surface) spot.y = surface.y + 0.01;
			return spot;
		};
		const there = stand(other.position);
		const here = stand(from);
		void item.flyTo(there, room.facingFrom(there), { arc: 0.5 });
		void other.flyTo(here, room.facingFrom(here), { arc: 1.3 });
		room.sound.swap();
		this.events.say("house.say.swapped", { first: item.figure!.name, second: other.figure!.name });
	}

	/** Pointing closer than where the floor ends, it stays at its edge: further on it would go below. */
	private floorBefore({ ray }: Raycaster) {
		const { surfaces, items } = this.room;
		const [floor] = [...surfaces].sort((a, b) => a.y - b.y || (b.right - b.left) * (b.front - b.back) - (a.right - a.left) * (a.front - a.back));
		if (!floor || ray.direction.y >= 0) return undefined;
		const point = ray.at((floor.y - ray.origin.y) / ray.direction.y, vec());
		if (point.z < floor.back) return undefined;
		this.hold!.target = findPlace(floor, point, this.hold!.item, items);
		return floor;
	}

	/** The surface meant by pointing here, also when pointing at its edge or at the wall above it. */
	private surfaceNear(hit: Vector3, normal: Vector3): { surface?: Surface; point: Vector3 } {
		const { surfaces } = this.room;
		if (normal.y > 0.6) {
			const surface = this.room.surfaceBelow(hit, 0.02);
			return { surface: surface && hit.y - surface.y <= 0.12 ? surface : undefined, point: hit.clone() };
		}
		const inside = hit.clone().addScaledVector(normal, -0.35);
		const edge = surfaces.find(
			(surface) => Math.abs(surface.y - hit.y) < 0.28 && inside.x > surface.left && inside.x < surface.right &&
				inside.z > surface.back && inside.z < surface.front
		);
		if (edge) return { surface: edge, point: inside };
		const point = hit.clone().addScaledVector(normal, 0.4);
		const below = this.room.surfaceBelow(point, 0.25);
		return { surface: below && point.y - below.y < 1.75 ? below : undefined, point };
	}
}
