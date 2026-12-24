import { MOUSE, Spherical, Vector3, type PerspectiveCamera } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { RoomDefinition } from "./defineRoom";
import { approach, clamp, easeInOut, randomBetween, vec, type Easing } from "./math";
import type { Tweens } from "./tweens";

/** On tall screens the room is seen closer than it fits, and slides sideways. */
const SLIDING_DISTANCE = 1.3;
const STOP_SPEED = 7;
/** Of all it can turn, what it turns each time it is asked to. */
const TURN_STEP = 0.5;

/** Looks around the room: turning, zooming, sliding between stops and staged shots. */
export class RoomCamera {
	readonly camera: PerspectiveCamera;
	private readonly canvas: HTMLElement;
	private readonly tweens: Tweens;
	/** True during staged shots, when the person cannot move the view. */
	private staged = false;
	private suspended = false;
	private readonly controls: OrbitControls;
	private room?: RoomDefinition;
	private slideGoal: number | null = null;
	/** Where the view is turning to, or getting closer to, by itself. */
	private turnGoal: { angle: number; reach: number } | null = null;
	/** Asked for with a button: it moves even with something in the hand. */
	private isAsked = false;
	private saved?: { position: Vector3; target: Vector3 };
	private shaking = 0;
	private readonly lastPosition = new Vector3();

	constructor(camera: PerspectiveCamera, canvas: HTMLElement, tweens: Tweens) {
		this.camera = camera;
		this.canvas = canvas;
		this.tweens = tweens;
		this.controls = new OrbitControls(camera, canvas);
		this.controls.enableDamping = true;
		this.controls.dampingFactor = 0.07;
		this.controls.enablePan = false;
		this.controls.rotateSpeed = 0.6;
		this.controls.mouseButtons.RIGHT = MOUSE.ROTATE;
		this.controls.addEventListener("start", () => (this.turnGoal = null));
	}

	/** On tall screens only a slice of the room is visible at a time. */
	get slides() {
		return this.camera.aspect < 1;
	}

	/** What is seen at a point of the window, in the air between the camera and the room. */
	pointBefore(x: number, y: number) {
		const { camera, controls } = this;
		const { left, top, width, height } = this.canvas.getBoundingClientRect();
		const towards = vec(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2, 0.5)
			.unproject(camera).sub(camera.position).normalize();
		const toRoom = camera.position.distanceTo(controls.target) * 0.6;
		const toFloor = towards.y < 0 ? (camera.position.y / -towards.y) * 0.8 : Infinity;
		return camera.position.clone().addScaledVector(towards, Math.min(toRoom, toFloor));
	}

	/** What is seen at a point of the window, on a wall across the room at that `z`. */
	pointOnWall(x: number, y: number, z: number) {
		const { left, top, width, height } = this.canvas.getBoundingClientRect();
		const { position } = this.camera;
		const towards = vec(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2, 0.5).unproject(this.camera).sub(position);
		return position.clone().addScaledVector(towards, (z - position.z) / towards.z);
	}

	enter(room: RoomDefinition) {
		this.room = room;
		this.camera.fov = room.camera.fieldOfView;
		this.saved = undefined;
		this.staged = false;
		this.controls.target.x = 0;
		this.syncControls();
		this.goHome();
	}

	/** Back to the resting view of the room, keeping the stop if it slides. */
	goHome() {
		if (!this.room) return;
		const { position, target, turn, tilt, fitsAt } = this.room.camera;
		const { slides, controls, camera } = this;
		const stop = slides ? clamp(controls.target.x || this.stopAt(this.room.firstStop), ...this.stopRange()) : 0;

		const distance = slides ? SLIDING_DISTANCE : clamp(fitsAt / camera.aspect, 1, 2.9);
		controls.target.set(...target);
		camera.position.set(...position).sub(controls.target).multiplyScalar(distance).add(controls.target);
		camera.updateProjectionMatrix();

		controls.enableRotate = !slides;
		if (slides) camera.position.x = controls.target.x = stop;
		const reach = camera.position.distanceTo(controls.target);
		controls.minDistance = reach * 0.42;
		controls.maxDistance = reach * 1.15;
		controls.minAzimuthAngle = -turn;
		controls.maxAzimuthAngle = turn;
		[controls.minPolarAngle, controls.maxPolarAngle] = tilt;
		this.slideGoal = null;
		this.turnGoal = null;
		controls.update();
	}

	/** Leaves the view still while a figure is being carried. */
	hold(on: boolean) {
		this.suspended = on;
		this.isAsked = false;
		this.syncControls();
	}

	// ---- Sliding (tall screens) ----

	/** Moves the view sideways by some pixels of finger travel. */
	slide(pixels: number) {
		if (!this.slides) return;
		this.slideGoal = null;
		this.moveSideways(pixels * this.worldPerPixel(this.controls.target));
	}

	/** Ends a slide: rests on the stop it was heading to. */
	settleSlide(pixelsPerSecond: number) {
		if (!this.slides || !this.room) return;
		this.isAsked = true;
		const x = this.controls.target.x;
		const heading = x + pixelsPerSecond * 0.18 * this.worldPerPixel(this.controls.target);
		const stops = Object.values(this.room.stops);
		this.slideGoal = stops.reduce((best, stop) =>
			Math.abs(stop - heading) < Math.abs(best - heading) ? stop : best
		);
	}

	goToStop(name: string) {
		if (this.slides) this.slideGoal = this.stopAt(name);
	}

	// ---- With buttons ----

	/** Looks to one side: the next stop on tall screens, or a turn. `direction` is -1 or 1. */
	look(direction: number) {
		if (this.staged || !this.room) return;
		this.isAsked = true;
		if (!this.slides) return this.turnTo(({ angle, reach }) => ({ angle: angle - direction * this.room!.camera.turn * TURN_STEP, reach }));
		const from = this.slideGoal ?? this.controls.target.x;
		const ahead = Object.values(this.room.stops).filter((stop) => (stop - from) * direction > 0.05);
		if (ahead.length) this.slideGoal = direction > 0 ? Math.min(...ahead) : Math.max(...ahead);
	}

	/** Below 1, closer. */
	zoom(factor: number) {
		if (this.staged || !this.room) return;
		this.isAsked = true;
		this.turnTo(({ angle, reach }) => ({ angle, reach: reach * factor }));
	}

	private turnTo(change: (from: { angle: number; reach: number }) => { angle: number; reach: number }) {
		const { controls } = this;
		const { angle, reach } = change(this.turnGoal ?? { angle: controls.getAzimuthalAngle(), reach: controls.getDistance() });
		this.turnGoal = {
			angle: clamp(angle, controls.minAzimuthAngle, controls.maxAzimuthAngle),
			reach: clamp(reach, controls.minDistance, controls.maxDistance),
		};
	}

	private followTurn({ angle, reach }: { angle: number; reach: number }, dt: number) {
		const { camera, controls: { target } } = this;
		const from = new Spherical().setFromVector3(camera.position.clone().sub(target));
		const speed = this.tweens.reducedMotion ? 1000 : STOP_SPEED;
		from.theta = approach(from.theta, angle, speed, dt);
		from.radius = approach(from.radius, reach, speed, dt);
		camera.position.setFromSpherical(from).add(target);
		camera.lookAt(target);
		if (Math.abs(from.theta - angle) < 0.002 && Math.abs(from.radius - reach) < 0.01) this.turnGoal = null;
	}

	/** Follows a figure carried to the edge of the screen. `direction` is -1 or 1. */
	pushSideways(direction: number, dt: number) {
		if (this.slides) this.moveSideways(direction * 4.5 * dt);
	}

	// ---- Staged shots ----

	/** Takes the view from the person until `endStage`. */
	beginStage() {
		this.staged = true;
		this.turnGoal = null;
		this.syncControls();
		this.saved = { position: this.camera.position.clone(), target: this.controls.target.clone() };
	}

	/** On tall screens, starts by the door one came in by. */
	arriveAt(x: number) {
		if (this.slides) this.moveSideways(x - this.controls.target.x);
	}

	moveTo(position: Vector3, target: Vector3, duration = 1.1, ease: Easing = easeInOut) {
		const from = { position: this.camera.position.clone(), target: this.controls.target.clone() };
		// Narrow screens need more distance to fit the same shot
		const distance = clamp(1.1 / this.camera.aspect, 1, 1.9);
		const goal = position.clone().sub(target).multiplyScalar(distance).add(target);
		return this.tweens.run(duration, (t) => {
			this.camera.position.lerpVectors(from.position, goal, t);
			this.controls.target.lerpVectors(from.target, target, t);
			this.camera.lookAt(this.controls.target);
		}, ease);
	}

	/** Gives the view back. On tall screens it returns to what matters now, `x`. */
	async endStage(duration = 1.3, x?: number) {
		if (this.saved) {
			const { position, target } = this.saved;
			if (this.slides && x !== undefined) position.x = target.x = clamp(x, ...this.stopRange());
			const from = { position: this.camera.position.clone(), target: this.controls.target.clone() };
			await this.tweens.run(duration, (t) => {
				this.camera.position.lerpVectors(from.position, position, t);
				this.controls.target.lerpVectors(from.target, target, t);
				this.camera.lookAt(this.controls.target);
			});
		}
		this.saved = undefined;
		this.staged = false;
		this.syncControls();
	}

	shake(strength: number) {
		if (!this.tweens.reducedMotion && !this.tweens.isSkipping) this.shaking = Math.max(this.shaking, strength);
	}

	/** @returns true while the view is moving. */
	update(dt: number): boolean {
		const isFree = !this.staged && (!this.suspended || this.isAsked);
		if (this.turnGoal && isFree) this.followTurn(this.turnGoal, dt);
		if (this.slideGoal !== null && isFree) {
			const x = this.controls.target.x;
			this.moveSideways(approach(x, this.slideGoal, STOP_SPEED, dt) - x);
			if (Math.abs(this.slideGoal - this.controls.target.x) < 0.005) this.slideGoal = null;
		}
		if (this.controls.enabled) this.controls.update();
		const moved = this.lastPosition.distanceToSquared(this.camera.position) > 1e-7;
		this.lastPosition.copy(this.camera.position);
		return moved || this.shaking > 0;
	}

	/** Draws with the tremble applied, without letting it add up. */
	withShake(dt: number, draw: () => void) {
		if (this.shaking < 0.002) {
			this.shaking = 0;
			return draw();
		}
		const still = this.camera.position.clone();
		const reach = this.shaking * 0.16;
		const tremble = () => randomBetween(-reach, reach);
		this.camera.position.add(vec(tremble(), tremble(), tremble()));
		draw();
		this.camera.position.copy(still);
		this.shaking *= Math.exp(-7 * dt);
	}

	/** Size in the room of one screen pixel, at the depth of `point`. */
	worldPerPixel(point: Vector3) {
		const depth = this.camera.position.distanceTo(point);
		return (2 * depth * Math.tan((this.camera.fov * Math.PI) / 360)) / this.canvas.clientHeight;
	}

	dispose() {
		this.controls.dispose();
	}

	private syncControls() {
		this.controls.enabled = !this.staged && !this.suspended;
	}

	private moveSideways(distance: number) {
		const x = clamp(this.controls.target.x + distance, ...this.stopRange());
		this.camera.position.x += x - this.controls.target.x;
		this.controls.target.x = x;
	}

	private stopAt(name: string) {
		return this.room?.stops[name] ?? 0;
	}

	private stopRange(): [number, number] {
		const stops = Object.values(this.room?.stops ?? { only: 0 });
		return [Math.min(...stops), Math.max(...stops)];
	}
}
