import { RigidBodyType, type Collider, type RigidBody } from "@dimforge/rapier3d-compat";
import { Quaternion, Vector3, type Object3D } from "three";
import { clamp, easeInOutSoft, linear, UP, vec, type Easing } from "./math";
import type { LiveRoom } from "./LiveRoom";
import type { SoundMaterial } from "./sound";
import type { Figure } from "./figures/figure";

const COLLIDES_WITH_ALL = 0xffffffff;
const COLLIDES_WITH_NOTHING = 0;
/**
 * Staying this close to one pose, for this long, counts as still. Speed is not
 * enough: a leaning figure can tremble forever without going anywhere.
 */
const REST = { distance: 0.06, angle: 0.1, seconds: 1.2 };

export interface ItemOptions {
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
	duration?: number;
	arc?: number;
	ease?: Easing;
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
	readonly position = new Vector3();
	readonly rotation = new Quaternion();
	/** Carried or flying: moves by hand and collides with nothing. */
	isGuided = false;
	isHeld = false;
	isRemoved = false;
	wasThrown = false;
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
		{ radius, foot = radius, height, material = "plastic", figure, onRemove }: ItemOptions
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
		this.onRemove = onRemove;
		mesh.traverse((part) => (part.userData.item = this));
	}

	get isMoving() {
		return this.isGuided || this.squash > 0 || !this.body.isSleeping();
	}

	get isUpright() {
		return UP.clone().applyQuaternion(this.rotation).y > 0.93;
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
		return this;
	}

	guide(on: boolean) {
		this.isGuided = on;
		this.body.setBodyType(on ? RigidBodyType.KinematicPositionBased : RigidBodyType.Dynamic, true);
		for (const collider of this.colliders) {
			collider.setCollisionGroups(on ? COLLIDES_WITH_NOTHING : COLLIDES_WITH_ALL);
		}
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
	launch(velocity: Vector3, spin: Vector3) {
		this.flight = undefined;
		this.guide(false);
		this.body.setLinvel(velocity, true);
		this.body.setAngvel(spin, true);
		this.wasThrown = true;
	}

	/** Jumps in an arc to a point and lands standing, then physics takes over again. */
	async flyTo(goal: Vector3, facing: number, { duration, arc, ease = easeInOutSoft }: Flight = {}) {
		const from = { position: this.position.clone(), rotation: this.rotation.clone() };
		const to = { position: goal.clone(), rotation: new Quaternion().setFromAxisAngle(UP, facing) };
		const distance = from.position.distanceTo(to.position);
		const height = arc ?? 0.5 + distance * 0.16;
		const landed = await this.guideAlong(duration ?? clamp(0.3 + distance * 0.045, 0.34, 0.8), (t) => {
			const position = vec().lerpVectors(from.position, to.position, t);
			position.y += Math.sin(t * Math.PI) * height;
			this.put(position, from.rotation.clone().slerp(to.rotation, Math.min(1, t * 1.4)));
		}, ease);
		if (!landed) return;

		this.flight = undefined;
		this.guide(false);
		this.put(to.position, to.rotation);
		this.squash = 1;
		this.room.sound.knock(this.room.materialAt(to.position), 3, this.material);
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
