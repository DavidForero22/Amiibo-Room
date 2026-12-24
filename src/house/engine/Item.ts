import { RigidBodyType, type Collider, type RigidBody } from "@dimforge/rapier3d-compat";
import { Box3, Quaternion, Vector3, type Object3D } from "three";
import { clamp, easeInOutSoft, lerp, linear, UP, vec, type Easing } from "./math";
import type { LiveRoom } from "./LiveRoom";
import type { SoundMaterial } from "./sound";
import { isOver, type Surface } from "./surfaces";
import type { Figure } from "./figures/figure";

const COLLIDES_WITH_ALL = 0xffffffff;
const COLLIDES_WITH_NOTHING = 0;
/** Rapier groups: what it is in the upper half, what it collides with in the lower one. */
export const PUSHER = 0x0002ffff;
const COLLIDES_WITH_NO_PUSHER = 0xfffffffd;
/**
 * Staying this close to one pose, for this long, counts as still. Speed is not
 * enough: a leaning figure can tremble forever without going anywhere.
 */
const ON_ITS_BACK = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
const REST = { distance: 0.06, angle: 0.1, seconds: 1.2 };

/** What a loose thing is, for those who look for it in the room. */
export type ItemKind =
	| "apple" | "ball" | "cactus" | "cartridge" | "cushion" | "duck" | "mug" | "orange" | "paper" | "socks" | "tape" | "toast" | "tyre";

/** Who sent it flying. */
export type Thrower = "hand" | "toaster";

export interface ItemOptions {
	kind?: ItemKind;
	/** Things can be left on it. */
	isFlat?: boolean;
	/** Room it needs around it, seen from above. */
	radius: number;
	/** Radius of the part that touches the surface. */
	foot?: number;
	height: number;
	material?: SoundMaterial;
	/** Set only on collected figures. */
	figure?: Figure;
	/** Called with the item gone, to free what it alone used. */
	onRemove?: () => void;
}

/** The physics has no rolling friction: slow things are braked here, or a can would roll all night. */
const SPIN_DAMPING = { free: 0.7, slow: 5, slowBelow: 0.9 };

interface Flight {
	/** Lands lying on its back instead of standing. */
	isLying?: boolean;
	duration?: number;
	arc?: number;
	ease?: Easing;
	/** Starts this small and grows on the way, or the opposite if it is flying away. */
	size?: number;
}

/** Something loose that can be picked up, thrown and knocked over. */
export class Item {
	readonly mesh: Object3D;
	readonly body: RigidBody;
	readonly radius: number;
	readonly foot: number;
	readonly height: number;
	readonly material: SoundMaterial;
	readonly figure?: Figure;
	readonly kind?: ItemKind;
	readonly isFlat: boolean;
	/** From its middle down to its base and up to its top. */
	readonly below: number;
	readonly above: number;
	readonly position = new Vector3();
	readonly rotation = new Quaternion();
	/** Carried or flying: moves by hand and collides with nothing. */
	isGuided = false;
	isHeld = false;
	/** Guided, but put away inside something: it stays still until it is let go. */
	isStowed = false;
	isRemoved = false;
	/** On its way out: it no longer counts as being in the room. */
	isLeaving = false;
	/** Where it is flying to, which is already taken. */
	heading?: Vector3;
	wasThrown = false;
	/** Somebody has picked it up since the room was opened or tidied. */
	wasCarried = false;
	/** Seconds it has been falling out of the room. */
	outFor = 0;
	/** On its way since it was thrown, until it lands or somebody touches it. */
	thrown?: { by: Thrower; from: Vector3 };
	private readonly previousPosition = new Vector3();
	private readonly previousRotation = new Quaternion();
	private readonly velocity = new Vector3();
	private readonly room: LiveRoom;
	private readonly colliders: Collider[];
	private readonly onRemove?: () => void;
	private flight?: symbol;
	private squash = 0;
	private stillFor = 0;
	private readonly restPosition = new Vector3();
	private readonly restRotation = new Quaternion();

	constructor(
		room: LiveRoom,
		mesh: Object3D,
		body: RigidBody,
		colliders: Collider[],
		{ radius, foot = radius, height, material = "plastic", figure, kind, isFlat = false, onRemove }: ItemOptions
	) {
		this.room = room;
		this.mesh = mesh;
		this.body = body;
		this.colliders = colliders;
		this.radius = radius;
		this.foot = foot;
		this.height = height;
		this.material = material;
		this.figure = figure;
		this.kind = kind;
		this.isFlat = isFlat;
		// The middle of a figure is at its feet
		const box = figure ? undefined : new Box3().setFromObject(mesh);
		this.below = box ? -box.min.y : 0;
		this.above = box ? box.max.y : height;
		this.onRemove = onRemove;
		mesh.traverse((part) => (part.userData.item = this));
	}

	get isMoving() {
		return (this.isGuided ? !this.isStowed : !this.body.isSleeping()) || this.squash > 0;
	}

	/** 1 standing, 0 lying down, -1 head down. */
	get uprightness() {
		return UP.clone().applyQuaternion(this.rotation).y;
	}

	get isUpright() {
		return this.uprightness > 0.93;
	}

	/** Lying down, or nearly. */
	get isFallen() {
		return this.uprightness < 0.5;
	}

	/** Standing still somewhere, and nobody is moving it. */
	get isResting() {
		return !this.isGuided && (this.body.isSleeping() || this.stillFor > 0.5);
	}

	/** It rests on a surface. */
	isOn(surface: Surface) {
		return this.isResting && isOver(surface, this.position) && Math.abs(this.position.y - this.below - surface.y) < 0.2;
	}

	/** It has not gone anywhere for a while. */
	get isStill() {
		return this.stillFor > REST.seconds;
	}

	/** Which way it faces, as an angle around the vertical. */
	get facing() {
		const front = vec(0, 0, 1).applyQuaternion(this.rotation);
		return Math.atan2(front.x, front.z);
	}

	/** Moves it at once, and stops it. */
	put(position: Vector3, rotation?: Quaternion) {
		this.body.setTranslation(position, true);
		if (rotation) this.body.setRotation(rotation, true);
		this.body.setLinvel(vec(), true);
		this.body.setAngvel(vec(), true);
		this.readBody();
		this.previousPosition.copy(this.position);
		this.previousRotation.copy(this.rotation);
		this.velocity.set(0, 0, 0);
		this.stillFor = 0;
		this.thrown = undefined;
		return this;
	}

	guide(on: boolean) {
		this.isGuided = on;
		this.isStowed = false;
		// Whatever flight there was is over
		this.heading = undefined;
		this.mesh.scale.setScalar(1);
		this.body.setBodyType(on ? RigidBodyType.KinematicPositionBased : RigidBodyType.Dynamic, true);
		for (const collider of this.colliders) {
			collider.setCollisionGroups(on ? COLLIDES_WITH_NOTHING : COLLIDES_WITH_ALL);
		}
	}

	/** For a while, what is moved by hand goes through it: what has just knocked it would not let it fly. */
	dodgePushers(seconds: number) {
		for (const collider of this.colliders) collider.setCollisionGroups(COLLIDES_WITH_NO_PUSHER);
		this.room.after(seconds, () => {
			if (this.isRemoved || this.isGuided) return;
			for (const collider of this.colliders) collider.setCollisionGroups(COLLIDES_WITH_ALL);
		});
	}

	cancelFlight() {
		this.flight = undefined;
	}

	/**
	 * Moves it by hand for a while. Being picked up or asked to fly elsewhere ends it.
	 * @returns true if nothing interrupted it; it is still guided then.
	 */
	async guideAlong(duration: number, move: (progress: number) => void, ease: Easing = linear): Promise<boolean> {
		const flight = (this.flight = Symbol("flight"));
		const isMine = () => this.flight === flight && !this.isHeld && !this.isRemoved;
		this.guide(true);
		await this.room.tweens.run(duration, (t) => isMine() && move(t), ease);
		return isMine();
	}

	/** Lets it go with some speed. */
	launch(velocity: Vector3, spin: Vector3, by?: Thrower) {
		this.flight = undefined;
		this.guide(false);
		this.body.setLinvel(velocity, true);
		this.body.setAngvel(spin, true);
		this.wasThrown = true;
		this.thrown = by && { by, from: this.position.clone() };
	}

	/** Jumps in an arc to a point and lands standing, then physics takes over again. */
	async flyTo(goal: Vector3, facing: number, { duration, arc, ease = easeInOutSoft, isLying = false, size = 1 }: Flight = {}) {
		const from = { position: this.position.clone(), rotation: this.rotation.clone() };
		const to = { position: goal.clone(), rotation: new Quaternion().setFromAxisAngle(UP, facing) };
		if (isLying) to.rotation.multiply(ON_ITS_BACK);
		const distance = from.position.distanceTo(to.position);
		const height = arc ?? 0.5 + distance * 0.16;
		const flying = this.guideAlong(duration ?? clamp(0.3 + distance * 0.045, 0.34, 0.8), (t) => {
			const position = vec().lerpVectors(from.position, to.position, t);
			position.y += Math.sin(t * Math.PI) * height;
			this.put(position, from.rotation.clone().slerp(to.rotation, Math.min(1, t * 1.4)));
			this.mesh.scale.setScalar(lerp(size, 1, t));
		}, ease);
		this.heading = to.position;
		if (!(await flying)) return;

		this.flight = undefined;
		this.guide(false);
		this.put(to.position, to.rotation);
		this.squash = 1;
		this.room.sound.knock(this.room.materialAt(to.position), 3, this.material);
	}

	/** Leaves in an arc, without landing. @returns whether it got there; it is still guided then. */
	flyAway(goal: Vector3, { duration = 0.5, arc = 0.5, size = 1 }: Flight = {}): Promise<boolean> {
		const from = this.position.clone();
		return this.guideAlong(duration, (t) => {
			const position = vec().lerpVectors(from, goal, t);
			position.y += Math.sin(t * Math.PI) * arc;
			this.put(position);
			this.mesh.scale.setScalar(lerp(1, size, t));
		}, easeInOutSoft);
	}

	/** Before each physics step. */
	remember() {
		this.previousPosition.copy(this.position);
		this.previousRotation.copy(this.rotation);
	}

	/**
	 * After each physics step. Brakes slow items and measures how long they have
	 * been still, because one can that never stops rolling would keep the shadows
	 * being redrawn.
	 * @returns how hard it was hit, 0 if it was not.
	 */
	afterStep(step: number, gravity: number): number {
		if (this.isGuided || this.body.isSleeping()) return 0;
		this.readBody();
		const now = this.body.linvel();
		const jolt = Math.hypot(now.x - this.velocity.x, now.y - this.velocity.y + gravity * step, now.z - this.velocity.z);
		this.velocity.set(now.x, now.y, now.z);

		const isSlow = this.velocity.length() < SPIN_DAMPING.slowBelow;
		this.body.setAngularDamping(isSlow ? SPIN_DAMPING.slow : SPIN_DAMPING.free);

		const isStill =
			this.position.distanceTo(this.restPosition) < REST.distance &&
			this.rotation.angleTo(this.restRotation) < REST.angle;
		if (isStill) this.stillFor += step;
		else {
			this.stillFor = 0;
			this.restPosition.copy(this.position);
			this.restRotation.copy(this.rotation);
		}
		return jolt > 1.5 ? jolt : 0;
	}

	sleep() {
		this.stillFor = 0;
		this.body.sleep();
		this.wasThrown = false;
	}

	/** Moves the mesh; `between` blends the last two physics steps. */
	draw(between: number, dt: number) {
		if (this.isGuided) {
			this.mesh.position.copy(this.position);
			this.mesh.quaternion.copy(this.rotation);
		} else {
			this.mesh.position.lerpVectors(this.previousPosition, this.position, between);
			this.mesh.quaternion.slerpQuaternions(this.previousRotation, this.rotation, between);
		}
		if (this.squash > 0) {
			this.squash = Math.max(0, this.squash - dt * 4);
			const amount = Math.sin(this.squash * 9) * this.squash * 0.13;
			this.mesh.scale.set(1 + amount * 0.6, 1 - amount, 1 + amount * 0.6);
		}
	}

	/** Called by the room; use `room.remove(item)`. */
	dispose() {
		this.isRemoved = true;
		this.onRemove?.();
	}

	private readBody() {
		const { x, y, z } = this.body.translation();
		this.position.set(x, y, z);
		const rotation = this.body.rotation();
		this.rotation.set(rotation.x, rotation.y, rotation.z, rotation.w);
	}
}
