import type { ScreenId, TouchSurface } from "./screen";
import { ColliderDesc, Ray, RigidBodyDesc, World, type Collider } from "@dimforge/rapier3d-compat";
import {
	Color,
	Euler,
	Group,
	Mesh,
	Quaternion,
	Scene,
	Vector3,
	type BufferGeometry,
	type Light,
	type Material,
	type Object3D,
	type SpotLight,
} from "three";
import type { ObjectDefinition, ObjectParts } from "./defineObject";
import type { RoomDefinition, RoomLook } from "./defineRoom";
import { Item, PUSHER, type ItemKind, type ItemOptions, type Thrower } from "./Item";
import type { Doorway, Passage, Side } from "./passage";
import { LightSwitch } from "./lights";
import { Materials } from "./Materials";
import { lerp, randomBetween, vec, type Triple } from "./math";
import { mergeStatics } from "./mergeStatics";
import { meshesOf, type Touchable } from "./Outline";
import type { RoomCamera } from "./RoomCamera";
import type { Sound, SoundMaterial } from "./sound";
import { keepInside, surfaceBelow, type Surface } from "./surfaces";
import type { TextKey, TextParams } from "./text";
import type { Tweens } from "./tweens";
import type { Festivity } from "./festivity";
import { isDark, type Sky } from "./sky";
import type { GameControls } from "./input/game";
import type { GestureRequest } from "./input/Gesture";
import type { Figure } from "./figures/figure";
import type { Achieve } from "../achievements/catalogue";

const STEP = 1 / 60;
const GRAVITY = 19;
/** Below this, something is no longer in the room. */
const UNDER_FLOOR = -2;
/** From leaving a room in the open air until coming back: enough to reach the street and bounce. */
const SECONDS_OUT = 3;
/** How much of a knock down in the street is heard from above. */
const FROM_AFAR = 0.25;
/** What is left of the light that comes from everywhere, with no power. */
const DARKEST = 0.12;

/** What changes in a room as the collection grows. */
export interface RoomProgress {
	passages: readonly Passage[];
	/** Figures in the whole house. */
	collected: number;
}

/** What the engine lends to the room it is showing. */
export interface RoomServices {
	camera: RoomCamera;
	tweens: Tweens;
	sound: Sound;
	text: (key: TextKey) => string;
	/** Asks the person to turn, drag or hold. Resolves false if they give up. */
	askGesture: (request: GestureRequest) => Promise<boolean>;
	/** Hands the camera and the only button to a game until `play` resolves. */
	playGame: (controls: GameControls, play: () => Promise<void>) => Promise<void>;
	/** Goes up to something with `approach` and leaves it to a screen of the page, until the person closes it. */
	openScreen: (id: ScreenId, approach: () => Promise<void>, surface?: TouchSurface) => Promise<void>;
	/** Creates a figure in the room. It starts guided by whoever asked for it. */
	addFigure: (figure: Figure, position: Vector3, facing?: number) => Promise<Item>;
	/** Takes away a figure that in the end did not arrive. */
	discard: (item: Item) => void;
	/** Shows the name of a new figure. */
	reveal: (figure: Figure) => void;
	/** Tells the person something, in writing and to screen readers. */
	notice: (key: TextKey, params?: TextParams) => void;
	/** Asks to open the parcel. */
	openParcel: () => void;
	/** Asks to go through a door. */
	leaveBy: (side: Side) => void;
	/** Moves a figure to the room behind a door. */
	sendFigure: (figure: Item, side: Side) => void;
	/** Something that counts for an achievement has happened. */
	achieve: Achieve;
}

/** Something thrown has come to a stop. */
export interface Landing {
	item: Item;
	by: Thrower;
	from: Vector3;
	/** It left the room, and will come back on its own. */
	isLost: boolean;
}

interface DecorOptions {
	rotation?: Triple;
	castShadow?: boolean;
	receiveShadow?: boolean;
	/** It changes after being built, so it must keep its own mesh. */
	moves?: boolean;
	parent?: Object3D;
}

interface SolidOptions extends DecorOptions {
	/** Collides as a cylinder instead of a box. */
	round?: boolean;
	/** Its top is a surface where things can stand. */
	surface?: SoundMaterial;
	/** Corner radius, for `block`. */
	corner?: number;
}

export interface Tappable {
	id: number;
	label: TextKey;
	tap: () => void;
}

/** A fixed object that takes what is let go over it: figures, or a kind of thing. */
export interface Receiver {
	label: TextKey;
	/** Where the item waits while it is held over it. */
	point: Vector3;
	accepts: (item: Item) => boolean;
	/** @returns false if it does not want it. */
	take: (item: Item) => boolean;
}

/** A place where a figure looks good, used to fill and tidy the room. */
export interface Slot {
	position: Vector3;
}

/**
 * The room on screen. Objects build themselves through it, and everything they
 * create this way (bodies, lights, timers, materials) is freed when leaving.
 */
export class LiveRoom implements RoomServices {
	readonly definition: RoomDefinition;
	readonly scene = new Scene();
	readonly group = new Group();
	readonly materials = new Materials();
	readonly items: Item[] = [];
	readonly surfaces: Surface[] = [];
	readonly slots: Slot[] = [];
	/** Fixed meshes that stop the pointer. */
	readonly obstacles: Object3D[] = [];
	readonly tappables: Tappable[] = [];
	readonly receivers: Receiver[] = [];
	readonly doorways = new Map<Side, Doorway>();
	private progress: RoomProgress;
	readonly look: RoomLook;
	shadowLight?: SpotLight;
	/** What is over the house now. Another one replaces it when it changes. */
	sky: Sky;
	/** What the room is dressed up for, if it is. It does not change while it is open. */
	readonly festivity: Festivity | null;
	/** Something with a shadow has moved without the engine knowing. The engine clears it. */
	hasOldShadows = false;
	/** A parcel is waiting at the door. */
	giftReady = false;
	/** Seconds since the room was opened. */
	time = 0;
	/** When somebody last shook it. */
	shakenAt = -Infinity;
	/** What gives light and can be switched, unlike the glow of a toaster. */
	readonly lamps: LightSwitch[] = [];

	readonly camera: RoomCamera;
	readonly tweens: Tweens;
	readonly sound: Sound;
	readonly text: RoomServices["text"];
	readonly askGesture: RoomServices["askGesture"];
	readonly playGame: RoomServices["playGame"];
	readonly openScreen: RoomServices["openScreen"];
	readonly addFigure: RoomServices["addFigure"];
	readonly discard: RoomServices["discard"];
	readonly reveal: RoomServices["reveal"];
	readonly notice: RoomServices["notice"];
	readonly openParcel: RoomServices["openParcel"];
	readonly leaveBy: RoomServices["leaveBy"];
	readonly sendFigure: RoomServices["sendFigure"];
	readonly achieve: Achieve;

	private readonly world = new World({ x: 0, y: -GRAVITY, z: 0 });
	private readonly built = new Map<unknown, ObjectParts<unknown>[]>();
	/** Run after each physics step, which can be several in a frame, or none. */
	private readonly stepTasks: (() => void)[] = [];
	private readonly frameTasks = new Set<(dt: number) => void>();
	private readonly landingTasks: ((landing: Landing) => void)[] = [];
	private readonly leaveTasks: (() => void)[] = [];
	private readonly switches: LightSwitch[] = [];
	private statics: Mesh[] = [];
	private timers = new Set<ReturnType<typeof setTimeout>>();
	private pendingTime = 0;
	private isNight: boolean;
	/** Power that gets to all the lamps, from 0 to 1. With less than 1 the water stops too. */
	power = 1;
	private shownPower = 1;
	private readonly ambients: [Light, number][] = [];

	constructor(definition: RoomDefinition, services: RoomServices, progress: RoomProgress, sky: Sky, festivity: Festivity | null) {
		this.progress = progress;
		this.festivity = festivity;
		this.sky = sky;
		this.isNight = isDark(sky);
		this.definition = definition;
		this.camera = services.camera;
		this.tweens = services.tweens;
		this.sound = services.sound;
		this.text = services.text;
		this.askGesture = services.askGesture;
		this.playGame = services.playGame;
		this.openScreen = services.openScreen;
		this.addFigure = services.addFigure;
		this.discard = services.discard;
		this.reveal = services.reveal;
		this.notice = services.notice;
		this.openParcel = services.openParcel;
		this.leaveBy = services.leaveBy;
		this.sendFigure = services.sendFigure;
		this.achieve = services.achieve;
		this.look = definition.look;
		this.world.timestep = STEP;
		this.scene.background = new Color(definition.background);
		this.scene.environmentIntensity = definition.look.reflections;
		this.scene.add(this.group);

		for (const placement of definition.objects) {
			const parts = placement.build(this);
			this.built.set(placement.definition, [...(this.built.get(placement.definition) ?? []), parts]);
			this.wire(parts);
		}
		mergeStatics(this.statics).forEach((made) => this.materials.keep(made));
		this.statics = [];
	}

	// ---- Building ----

	/** Something you see but cannot touch. */
	decor(geometry: BufferGeometry, material: Material, [x, y, z]: Triple, options: DecorOptions = {}) {
		const mesh = new Mesh(this.materials.keep(geometry), this.materials.keep(material));
		mesh.position.set(x, y, z);
		if (options.rotation) mesh.rotation.set(...options.rotation);
		mesh.castShadow = options.castShadow ?? true;
		mesh.receiveShadow = options.receiveShadow ?? true;
		(options.parent ?? this.group).add(mesh);
		if (!options.moves) this.statics.push(mesh);
		return mesh;
	}

	/** Something fixed that things collide with. */
	solid(geometry: BufferGeometry, material: Material, at: Triple, options: SolidOptions = {}) {
		const mesh = this.decor(geometry, material, at, options);
		geometry.computeBoundingBox();
		const half = geometry.boundingBox!.getSize(vec()).multiplyScalar(0.5);
		const shape = options.round ? ColliderDesc.cylinder(half.y, half.x) : ColliderDesc.cuboid(half.x, half.y, half.z);
		this.collider(shape, at, mesh.quaternion);
		this.obstacles.push(mesh);
		if (options.surface) {
			const [x, y, z] = at;
			this.surfaces.push({
				y: y + half.y, left: x - half.x, right: x + half.x, back: z - half.z, front: z + half.z,
				material: options.surface, radius: options.round ? half.x : undefined,
			});
		}
		return mesh;
	}

	/** The usual piece of furniture: a solid box with soft corners. */
	block(size: Triple, material: Material, at: Triple, options: SolidOptions = {}) {
		return this.solid(this.materials.box(...size, options.corner), material, at, options);
	}

	/** An invisible obstacle. */
	collider(shape: ColliderDesc, [x, y, z]: Triple, rotation = new Quaternion()): Collider {
		return this.world.createCollider(
			shape.setTranslation(x, y, z).setRotation(rotation).setFriction(0.8).setRestitution(0.25)
		);
	}

	/** An invisible obstacle that is moved by hand and pushes what it finds. */
	pusher(shapes: ColliderDesc[], at: Vector3, turn = 0) {
		const facing = (angle: number) => new Quaternion().setFromEuler(new Euler(0, angle, 0));
		const body = this.world.createRigidBody(
			RigidBodyDesc.kinematicPositionBased().setTranslation(at.x, at.y, at.z).setRotation(facing(turn))
		);
		const colliders = shapes.map((shape) => this.world.createCollider(shape.setFriction(0.8).setRestitution(0.1).setCollisionGroups(PUSHER), body));
		// A knock may last a single step
		const bodies = new Set<number>();
		this.stepTasks.push(() => {
			for (const own of colliders) {
				this.world.contactPairsWith(own, (other) => {
					const parent = other.parent();
					if (!parent || bodies.has(parent.handle)) return;
					this.world.contactPair(own, other, (contact) => {
						if (contact.numContacts() > 0) bodies.add(parent.handle);
					});
				});
			}
		});
		return {
			moveTo: (to: Vector3, angle: number) => {
				body.setNextKinematicTranslation(to);
				body.setNextKinematicRotation(facing(angle));
			},
			/** The loose things it has touched since the last time it was asked. */
			touched: () => {
				const items = this.items.filter((item) => bodies.has(item.body.handle));
				bodies.clear();
				return items;
			},
		};
	}

	/** Something loose that can be thrown around. */
	loose(mesh: Object3D, shapes: ColliderDesc[], at: Vector3, options: ItemOptions, facing = 0) {
		const body = this.world.createRigidBody(
			RigidBodyDesc.dynamic().setCcdEnabled(true).setLinearDamping(0.12)
		);
		const colliders = shapes.map((shape) => this.world.createCollider(shape, body));
		if (!options.figure) {
			const parts: Mesh[] = [];
			mesh.traverse((part) => {
				if (part instanceof Mesh) parts.push(part);
			});
			for (const part of parts) part.castShadow = part.receiveShadow = true;
			mergeStatics(parts).forEach((made) => this.materials.keep(made));
		}
		this.group.add(mesh);
		const item = new Item(this, mesh, body, colliders, options);
		this.items.push(item);
		return item.put(at, new Quaternion().setFromEuler(new Euler(0, facing, 0)));
	}

	/** `count` good places for figures, in a row between two points. */
	slotRow(from: Triple, to: Triple, count: number) {
		for (let i = 0; i < count; i++) {
			this.slots.push({ position: vec(...from).lerp(vec(...to), count > 1 ? i / (count - 1) : 0.5) });
		}
	}

	/** A light that is always on. */
	ambientLight<T extends Light>(light: T): T {
		this.scene.add(light);
		this.ambients.push([light, light.intensity]);
		return light;
	}

	switchable(parts: ConstructorParameters<typeof LightSwitch>[0]) {
		parts.lights?.forEach((light) => this.scene.add(light));
		const created = new LightSwitch(parts, this.progress.collected, this.isNight);
		this.switches.push(created);
		return created;
	}

	/** Like `switchable`, for what is there to give light. */
	lamp(parts: ConstructorParameters<typeof LightSwitch>[0]) {
		const lamp = this.switchable(parts);
		this.lamps.push(lamp);
		return lamp;
	}

	/** Another object of this room, to ask it for something. */
	get<Options, Api>(definition: ObjectDefinition<Options, Api>): Api {
		const api = this.getAll(definition).at(-1);
		if (!api) throw new Error("That object is not in this room");
		return api;
	}

	/** All the objects of a kind, when there are several. */
	getAll<Options, Api>(definition: ObjectDefinition<Options, Api>): Api[] {
		return (this.built.get(definition) ?? []).map(({ api }) => api as Api);
	}

	/** The door on one side, as it is now. */
	passage(side: Side): Passage {
		const passage = this.progress.passages.find((one) => one.side === side);
		if (!passage) throw new Error(`plan.ts has no door on the "${side}" side of this room`);
		return passage;
	}

	// ---- Living ----

	/** The collection has changed: doors open and lamps start working. */
	follow(progress: RoomProgress) {
		this.progress = progress;
		const started = this.switches.filter((lamp) => !lamp.works && progress.collected >= lamp.litAt);
		if (!started.length) return;
		started.forEach((lamp) => lamp.start(this.isNight));
		this.sound.clunk();
		const { label } = started[0];
		if (label) this.notice("house.say.lit", { name: this.text(label) });
	}

	/** Shadows are only drawn again when something asks for it. */
	moveShadows() {
		this.hasOldShadows = true;
	}

	/** Hands the only shadows there are to another light, which must be in the room already. */
	castShadowsFrom(light: SpotLight) {
		const before = this.shadowLight;
		if (light === before) return;
		if (before) {
			light.shadow.mapSize.copy(before.shadow.mapSize);
			before.castShadow = false;
			before.shadow.map?.dispose();
			before.shadow.map = null;
		}
		light.castShadow = true;
		this.shadowLight = light;
		this.moveShadows();
	}

	/** What tapping a lamp does. */
	tapLamp(lamp: LightSwitch) {
		if (lamp.works) {
			lamp.toggle();
			this.achieve("electrician");
			this.sound.clunk();
			return;
		}
		this.sound.tick();
		this.notice("house.say.unlit", { count: lamp.litAt - this.progress.collected });
	}

	/** Runs every frame until the returned function is called. */
	onFrame(task: (dt: number) => void) {
		this.frameTasks.add(task);
		return () => this.frameTasks.delete(task);
	}

	/** Runs every so often. */
	every(seconds: number, task: () => void) {
		let left = seconds;
		this.onFrame((dt) => {
			left -= dt;
			if (left > 0) return;
			left = seconds;
			task();
		});
	}

	/** Runs when what was thrown stops, unless somebody touches it before. */
	onLanding(task: (landing: Landing) => void) {
		this.landingTasks.push(task);
	}

	/** Runs when going to another room, but not when closing the page. */
	onLeave(task: () => void) {
		this.leaveTasks.push(task);
	}

	/** Somebody is going to another room. */
	sayGoodbye() {
		this.leaveTasks.forEach((task) => task());
	}

	/** Runs once, unless the room is left before. */
	after(seconds: number, task: () => void) {
		const timer = setTimeout(() => {
			this.timers.delete(timer);
			task();
		}, seconds * 1000);
		this.timers.add(timer);
	}

	get figures() {
		return this.items.filter((item) => item.figure && !item.isLeaving);
	}

	itemsOf(kind: ItemKind) {
		return this.items.filter((item) => item.kind === kind);
	}

	/** Something that does not move holds it, such as a shelf, and not another loose thing. */
	standsOnFixed({ position: { x, y, z }, below, body }: Item) {
		const down = new Ray({ x, y: y - below + 0.05, z }, { x: 0, y: -1, z: 0 });
		const hit = this.world.castRay(down, 0.25, true, undefined, undefined, undefined, body);
		return hit !== null && hit.collider.parent()?.isDynamic() !== true;
	}

	figuresOn(surface: Surface) {
		return this.figures.filter((figure) => figure.isOn(surface));
	}

	get isMoving() {
		return this.items.some((item) => item.isMoving);
	}

	surfaceBelow(point: Vector3, margin = 0) {
		return surfaceBelow(this.surfaces, point, margin);
	}

	materialAt(point: Vector3): SoundMaterial {
		return this.surfaceBelow(vec(point.x, point.y + 0.1, point.z), 0.1)?.material ?? "wood";
	}

	/** The angle at which a figure standing there looks at the room's camera. */
	facingFrom(point: Vector3) {
		const [, , z] = this.definition.camera.position;
		const x = this.camera.slides ? point.x : this.definition.camera.position[0];
		return Math.max(-0.6, Math.min(0.6, Math.atan2(x - point.x, z - point.z)));
	}

	/** The nearest slot with nothing on it. */
	freeSlot(near?: Vector3): Vector3 | undefined {
		const free = this.slots.filter(({ position }) =>
			this.items.every((item) => (item.heading ?? item.position).distanceTo(position) > Math.max(0.45, item.radius))
		);
		if (near) free.sort((a, b) => a.position.distanceTo(near) - b.position.distanceTo(near));
		return free[0]?.position.clone();
	}

	/** A random spot on the floor, for what does not fit anywhere else. */
	floorSpot() {
		const floor = this.surfaces.reduce((lowest, surface) => (surface.y < lowest.y ? surface : lowest));
		const spot = vec(randomBetween(floor.left, floor.right), floor.y, randomBetween(-1, floor.front));
		return keepInside(floor, spot, 0.6);
	}

	remove(item: Item) {
		this.world.removeRigidBody(item.body);
		this.group.remove(item.mesh);
		this.items.splice(this.items.indexOf(item), 1);
		item.dispose();
	}

	update(dt: number) {
		this.time += dt;
		this.pendingTime += dt;
		while (this.pendingTime >= STEP) {
			this.pendingTime -= STEP;
			this.step();
		}
		for (const item of this.items) item.draw(this.pendingTime / STEP, dt);
		for (const task of [...this.frameTasks]) task(dt);
		const isNight = isDark(this.sky);
		if (isNight !== this.isNight) {
			this.isNight = isNight;
			for (const light of this.switches) light.followDark(isNight);
		}
		for (const light of this.switches) light.update(dt, this.power);
		if (this.power !== this.shownPower) {
			this.shownPower = this.power;
			const share = lerp(DARKEST, 1, this.power);
			for (const [light, full] of this.ambients) light.intensity = full * share;
			this.scene.environmentIntensity = this.definition.look.reflections * share;
		}
	}

	dispose() {
		this.timers.forEach(clearTimeout);
		this.frameTasks.clear();
		for (const item of [...this.items]) this.remove(item);
		this.shadowLight?.shadow.map?.dispose();
		this.materials.dispose();
		this.world.free();
	}

	private step() {
		for (const item of this.items) item.remember();
		this.world.step();
		for (const task of this.stepTasks) task();
		for (const item of this.items) {
			const jolt = item.afterStep(STEP, GRAVITY);
			const isOut = item.position.y < UNDER_FLOOR;
			item.outFor = isOut ? item.outFor + STEP : 0;
			if (jolt) {
				this.sound.knock(this.materialAt(item.position), isOut ? jolt * FROM_AFAR : jolt, item.material);
				if (item.wasThrown && jolt > 6 && !isOut) this.camera.shake(Math.min(jolt / 70, 0.25));
			}
			if (item.isGuided) continue;
			if (this.isLost(item)) this.recover(item);
			else if (item.thrown && !isOut && (item.isStill || item.body.isSleeping())) this.land(item, false);
		}
		// All at once: two that touch would keep waking each other up
		const awake = this.items.filter((item) => !item.isGuided && !item.body.isSleeping());
		if (awake.every((item) => item.isStill)) awake.forEach((item) => item.sleep());
	}

	/** Thrown so hard that it left the room. With a street below, it has time to fall there. */
	private isLost({ position: { x, y, z }, outFor }: Item) {
		const { left, right, back, front, drop } = this.definition.bounds;
		if (drop) return outFor > SECONDS_OUT;
		return y < UNDER_FLOOR || x < left - 6 || x > right + 6 || z < back - 6 || z > front + 6;
	}

	private land(item: Item, isLost: boolean) {
		if (!item.thrown) return;
		const landing = { item, ...item.thrown, isLost };
		item.thrown = undefined;
		this.landingTasks.forEach((task) => task(landing));
	}

	private recover(item: Item) {
		this.land(item, true);
		const spot = this.floorSpot();
		spot.y = this.definition.bounds.height - 1;
		item.put(spot);
		this.sound.whoosh(8);
	}

	private wire({ label, touch = [], outline = touch, isLocked = () => false, onTap, onDropped, receives, dropPoint, onFrame }: ObjectParts<unknown>) {
		if (onFrame) this.onFrame(onFrame);
		if (!onTap && !onDropped) return;
		const accepts = ({ kind, figure }: Item) => (receives ? kind === receives : figure !== undefined);
		const receiver: Receiver | undefined =
			onDropped && label && dropPoint ? { label, point: dropPoint, accepts, take: onDropped } : undefined;
		if (receiver) this.receivers.push(receiver);
		const touchable: Touchable | undefined = onTap && { parts: meshesOf(outline), isLocked };
		for (const part of meshesOf(touch)) {
			Object.assign(part.userData, { tap: onTap, touchable, receiver });
			if (!this.obstacles.includes(part)) this.obstacles.push(part);
		}
		if (label && onTap) this.tappables.push({ id: this.tappables.length, label, tap: onTap });
	}
}

