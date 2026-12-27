import RAPIER from "@dimforge/rapier3d-compat";
import { Quaternion } from "three";
import type { Delivery, RoomDefinition } from "./defineRoom";
import { buildFigure, createAcrylic, highlight, type Acrylic } from "./figures/acrylic";
import { Hand } from "./figures/Hand";
import { FigureLibrary } from "./figures/FigureLibrary";
import type { Figure } from "./figures/figure";
import type { GameControls } from "./input/game";
import { Gesture, type GestureRequest } from "./input/Gesture";
import { KeyboardInput } from "./input/KeyboardInput";
import { PointerInput } from "./input/PointerInput";
import type { Item } from "./Item";
import { LiveRoom, type RoomProgress, type Tappable } from "./LiveRoom";
import { randomBetween, vec } from "./math";
import type { Side } from "./passage";
import { Outline } from "./Outline";
import { initialQuality, lowerQuality, QUALITY, SpeedWatch, type QualityLevel } from "./quality";
import { RoomCamera } from "./RoomCamera";
import type { Screen, ScreenId, TouchSurface } from "./screen";
import type { Festivity } from "./festivity";
import type { Sky } from "./sky";
import type { Achieve } from "../achievements/catalogue";
import { Sound } from "./sound";
import type { TextKey, TextParams } from "./text";
import { Tweens } from "./tweens";
import { loadEffects, View } from "./View";

/** Where a figure was left. */
export interface FigurePlace {
	position: [number, number, number];
	rotation: [number, number, number, number];
}

/** By figure. Null for one that lives in the room but has no spot yet. */
export type FigurePlaces = Record<string, FigurePlace | null>;

/** Everything needed to show a room. */
export interface RoomVisit {
	room: RoomDefinition;
	figures: readonly Figure[];
	places: FigurePlaces;
	progress: RoomProgress;
	sky: Sky;
	/** What to dress it up for. */
	festivity: Festivity | null;
}

/** What was picked up with a tap: a figure, or some other thing. */
export interface TapHeld {
	figure?: Figure;
}

/** A figure being carried with the pointer, at a point of the window. */
export interface Carry {
	figure: Figure;
	x: number;
	y: number;
}

/** What the engine tells the page. The page decides how to show it. */
export interface EngineEvents {
	/** Fixed things of the room that react, to offer them as buttons. */
	onObjects: (objects: readonly Tappable[]) => void;
	/** How many figures are in the room. */
	onFigures: (count: number) => void;
	/** Everything stopped after moving: a good time to save. */
	onRest: () => void;
	onSay: (key: TextKey, params?: TextParams) => void;
	/** Like `onSay`, but also worth showing on screen. */
	onNotice: (key: TextKey, params?: TextParams) => void;
	/** The parcel was tapped. */
	onOpenParcel: () => void;
	/** A door was used. */
	onLeave: (side: Side) => void;
	/** A figure went through a door. */
	onSend: (figure: Figure, side: Side) => void;
	/** A figure is being carried with the pointer, or null when it is let go. */
	onCarry: (carry: Carry | null) => void;
	/**
	 * A figure was let go. @returns whether it was over something of the page,
	 * which can keep it with `takeOut`. If it does not, it goes back to its spot.
	 */
	onDrop: (carry: Carry) => boolean;
	/** Asked to put a figure in the drawer, from the keyboard or by tapping it. */
	onKeep: (figure: Figure) => void;
	/** Figure to name with a floating label, or null. */
	onTag: (figure: Figure | null) => void;
	onGesture: (request: GestureRequest | null) => void;
	onGestureProgress: (progress: number) => void;
	/** A game starts, or null when it ends. */
	/** Something was picked up with a tap and waits for its place, or null when it no longer does. */
	onTapHold: (held: TapHeld | null) => void;
	onGame: (game: GameControls | null) => void;
	/** A screen of the page has to cover the room, or null when it is over. */
	onScreen: (screen: Screen | null) => void;
	onReveal: (figure: Figure) => void;
	/** The person has moved a figure. */
	onHandled: () => void;
	onAchieve: Achieve;
	/** The browser took the 3D away, usually for lack of memory. */
	onLost: () => void;
}

export interface EngineOptions {
	container: HTMLElement;
	events: EngineEvents;
	text: (key: TextKey) => string;
	label: string;
	reducedMotion: boolean;
	/** Without it, the one that suits the device. */
	quality?: QualityLevel;
	/** Lower the quality if the device cannot keep up. */
	adaptsQuality: boolean;
	/** Called with each room once it is built, to watch what happens in it. */
	onRoomBuilt?: (room: LiveRoom) => void;
	/** The element that follows the named figure. */
	tag: HTMLElement;
}

/** Any of these, anywhere on the page, lets the house be heard. */
const WAKING = ["pointerdown", "pointerup", "keydown"] as const;
/** To and from the drawer. Seen from so close, figures would look too big. */
const OUT_FLIGHT = { duration: 0.6, arc: 1.3, size: 0.45 };
const AWAY_FLIGHT = { duration: 0.48, arc: 0.9, size: 0.45 };
/** Between one and the next, when several come out. */
const OUT_BEAT = 0.07;
/** Long enough to reach the button in the label. */
const TAG_SECONDS = 4;
/** Tidying up this soon hides what has happened. */
const TIDY_AFTER_SHAKE = 3;

/**
 * Runs one room at a time: loads it, moves it and draws it. It knows nothing
 * about which rooms exist; the page hands it a definition.
 */
export class HouseEngine {
	private readonly view: View;
	private readonly camera: RoomCamera;
	private readonly outline: Outline;
	private readonly tweens = new Tweens();
	readonly sound = new Sound();
	private readonly library = new FigureLibrary();
	private readonly speed = new SpeedWatch();
	private adaptsQuality: boolean;
	private readonly resizing: ResizeObserver;
	private readonly events: EngineEvents;
	private readonly options: EngineOptions;

	private room?: LiveRoom;
	private hand?: Hand;
	private acrylic?: Acrylic;
	private inputs: { dispose: () => void }[] = [];
	private pointer?: PointerInput;
	private gesture: Gesture | null = null;
	private game: GameControls | null = null;
	/** A screen covers the room, which stops meanwhile. */
	private isCovered = false;
	private highlighted: Item | null = null;
	private tagged: { item: Item; left: number } | null = null;
	/** The scene is running by itself: a gift, a game, a screen, or going through a door. */
	private staging = false;
	/** Tapping a figure asks to keep it. */
	private keepsOnTap = false;
	private movesByTap = false;
	/** From which point of the window figures will come into the room. */
	private readonly origins = new Map<string, { x: number; y: number }>();
	private filling: Promise<void> = Promise.resolve();
	/** Until it ends, the room does not take in changes of the collection. */
	private presenting: Promise<unknown> = Promise.resolve();
	private onGiftOpened?: () => void;
	/** A scene of the parcel is on, which can be skipped. */
	private isPresenting = false;
	private disposed = false;
	private itemsMoved = true;
	private viewMoved = true;
	private outlineChanging = false;
	private lastTime = 0;
	private sinceDrawn = 0;

	/** Loads the physics and opens a room. Throws if the device cannot show 3D. */
	static async open(options: EngineOptions, visit: RoomVisit) {
		await Promise.all([RAPIER.init(), loadEffects(options.quality ?? initialQuality())]);
		const engine = new HouseEngine(options);
		try {
			engine.enter(visit);
			await engine.setFigures(visit.figures, visit.places);
			engine.start();
			return engine;
		} catch (error) {
			engine.dispose();
			throw error;
		}
	}

	private constructor(options: EngineOptions) {
		this.options = options;
		this.events = options.events;
		this.tweens.reducedMotion = options.reducedMotion;
		this.adaptsQuality = options.adaptsQuality;
		this.view = new View(options.container, options.quality ?? initialQuality());
		this.outline = new Outline(this.view.renderer);
		const { canvas } = this.view;
		canvas.tabIndex = 0;
		canvas.setAttribute("role", "application");
		this.setLabel(options.label);
		canvas.addEventListener("webglcontextlost", this.onContextLost);
		this.camera = new RoomCamera(this.view.camera, canvas, this.tweens);
		this.resizing = new ResizeObserver(() => {
			this.view.resize();
			if (!this.staging) this.camera.goHome();
		});
	}

	get quality() {
		return this.view.quality;
	}

	get isBusy() {
		return this.staging;
	}

	/** The person is carrying something. */
	get isHolding() {
		return Boolean(this.hand?.held);
	}

	get isDisposed() {
		return this.disposed;
	}

	/** Draw calls and triangles of the last frame, for the budgets in the docs. */
	get cost() {
		const { calls, triangles } = this.view.renderer.info.render;
		return { calls, triangles, moving: this.room?.isMoving ?? false };
	}

	setLabel(label: string) {
		this.view.canvas.setAttribute("aria-label", label);
	}

	focus() {
		this.view.canvas.focus({ preventScroll: true });
	}

	setReducedMotion(on: boolean) {
		this.tweens.reducedMotion = on;
	}

	setMuted(on: boolean) {
		this.sound.muted = on;
	}

	/** Draws as the person wants, or as the device can if there is no level. */
	chooseQuality(level?: QualityLevel) {
		this.adaptsQuality = !level;
		this.setQuality(level ?? initialQuality());
	}

	setQuality(level: QualityLevel) {
		this.view.setQuality(level);
		this.speed.reset();
	}

	/** The collection has grown. With a gift half open, the room finds out at the end. */
	setProgress(progress: RoomProgress) {
		const { room } = this;
		void this.presenting.then(() => {
			if (room && room === this.room) room.follow(progress);
		});
	}

	/** Time goes by, or the weather changes. */
	setSky(sky: Sky) {
		if (this.room) this.room.sky = sky;
	}

	/**
	 * Brings the room in line with the collection. Figures with a place always
	 * fit; of the rest, as many as there are slots left.
	 */
	setFigures(figures: readonly Figure[], places: FigurePlaces): Promise<void> {
		const { room } = this;
		// One at a time, or two calls in a row would add the same figure twice
		const filled = this.filling.then(() => this.presenting).then(() => this.fill(room, figures, places));
		this.filling = filled.catch(() => {});
		return filled;
	}

	private async fill(room: LiveRoom | undefined, figures: readonly Figure[], places: FigurePlaces) {
		if (!room || room !== this.room) return;
		const settled = figures.filter(({ id }) => id in places);
		const newcomers = figures.filter(({ id }) => !(id in places));
		const shown = [...settled, ...newcomers.slice(0, Math.max(0, room.slots.length - settled.length))];
		const wanted = new Set(shown.map(({ id }) => id));
		for (const item of room.figures) if (!wanted.has(item.figure!.id)) this.removeFigure(item);

		const present = new Set(room.figures.map((item) => item.figure!.id));
		const missing = shown.filter(({ id }) => !present.has(id));
		await Promise.all(missing.map((figure) => this.library.load(figure)));
		if (this.disposed || room !== this.room) return;

		// First those with a place of their own, so the rest go around them
		const withPlace = missing.filter(({ id }) => places[id]);
		for (const figure of withPlace) {
			const item = await this.addFigure(figure, vec());
			const { position, rotation } = places[figure.id]!;
			item.put(vec(...position), new Quaternion(...rotation));
		}
		let coming = 0;
		for (const figure of missing.filter(({ id }) => !places[id])) {
			const spot = room.freeSlot() ?? room.floorSpot();
			const item = await this.addFigure(figure, spot, room.facingFrom(spot));
			const origin = this.origins.get(figure.id);
			this.origins.delete(figure.id);
			if (origin && !this.tweens.reducedMotion) this.flyIn(item, origin, OUT_BEAT * coming++);
		}
		this.events.onFigures(room.figures.length);
	}

	/** Takes a figure away from the room. Where it goes is the business of the page. */
	takeOut(id: string) {
		const item = this.room?.figures.find(({ figure }) => figure!.id === id);
		if (!item) return;
		this.removeFigure(item);
		this.events.onFigures(this.room!.figures.length);
	}

	/** Like `takeOut`, but it is seen flying to a point of the window. */
	async putAway(id: string, { x, y }: { x: number; y: number }) {
		const { room } = this;
		const item = room?.figures.find(({ figure }) => figure!.id === id);
		if (!room || !item) return;
		if (this.hand?.held === item) this.hand.cancel();
		if (this.tweens.reducedMotion) return this.takeOut(id);
		if (this.highlighted === item) this.setHighlight(null);
		if (this.tagged?.item === item) this.showTag(null);
		item.isLeaving = true;
		this.events.onFigures(room.figures.length);
		this.sound.pickUp();
		const isGone = await item.flyAway(this.camera.pointBefore(x, y), AWAY_FLIGHT);
		if (!isGone || room !== this.room) return;
		this.sound.knock("wood", 2, item.material);
		this.removeFigure(item);
	}

	/** The next time `setFigures` adds this figure, it will come flying from a point of the window. */
	expectFrom(id: string, point: { x: number; y: number }) {
		this.origins.set(id, point);
	}

	private flyIn(item: Item, { x, y }: { x: number; y: number }, delay: number) {
		const room = this.room!;
		const spot = item.position.clone();
		item.guide(true);
		item.put(this.camera.pointBefore(x, y));
		item.heading = spot;
		item.mesh.visible = false;
		room.after(delay, () => {
			item.mesh.visible = true;
			if (item.isRemoved || item.isHeld) return;
			this.sound.pickUp();
			void item.flyTo(spot, room.facingFrom(spot), OUT_FLIGHT);
		});
	}

	/** While it is on, tapping a figure asks to keep it instead of making it hop. */
	setKeepsOnTap(on: boolean) {
		this.keepsOnTap = on;
		if (!on) this.setHighlight(null);
	}

	/** While it is on, things are moved with two taps instead of dragging them. */
	setMovesByTap(on: boolean) {
		this.movesByTap = on;
		if (!on) this.putBack();
	}

	/** What is in the hand goes back where it was. */
	putBack() {
		this.hand?.cancel();
	}

	throwHeld() {
		const held = this.hand?.held;
		if (!held) return;
		this.hand!.throwAhead();
		if (held.figure) this.events.onSay("house.say.thrown", { name: held.figure.name });
	}

	/** Looks to the left (-1) or to the right (1). */
	look(direction: number) {
		this.camera.look(direction);
	}

	/** Below 1, closer. */
	zoom(factor: number) {
		this.camera.zoom(factor);
	}

	/** Brings a figure in, let go at a point of the window. */
	bringIn(figure: Figure, x: number, y: number): Promise<void> {
		const { room } = this;
		const brought = this.filling.then(() => this.presenting).then(async () => {
			await this.library.load(figure);
			if (this.disposed || !room || room !== this.room) return;
			if (room.figures.some((item) => item.figure!.id === figure.id)) return;
			const spot = room.freeSlot() ?? room.floorSpot();
			this.pointer?.place(await this.addFigure(figure, spot, room.facingFrom(spot)), x, y);
			this.events.onFigures(room.figures.length);
		});
		// In the same queue as `setFigures`, which would add it again
		this.filling = brought.catch(() => {});
		return brought;
	}

	/** Where everything standing still is, to save it. */
	get places(): FigurePlaces {
		const places: FigurePlaces = {};
		for (const { figure, position, rotation, isGuided } of this.room?.figures ?? []) {
			if (isGuided) continue;
			places[figure!.id] = { position: position.toArray(), rotation: rotation.toArray() };
		}
		return places;
	}

	/** Stands every figure in its row, grouped by series. */
	tidy() {
		const { room } = this;
		if (!room || this.staging) return;
		this.hand?.cancel();
		const sorted = room.figures.sort(
			(a, b) =>
				a.figure!.series.localeCompare(b.figure!.series) || a.figure!.name.localeCompare(b.figure!.name)
		);
		sorted.slice(0, room.slots.length).forEach((item, i) =>
			room.after(i * 0.045, () => {
				if (item.isRemoved || item.isHeld) return;
				const { position } = room.slots[i];
				item.wasCarried = false;
				this.sound.pickUp();
				void item.flyTo(position, room.facingFrom(position), { duration: 0.7, arc: 1.2 });
			})
		);
		if (sorted.length && room.time - room.shakenAt < TIDY_AFTER_SHAKE) room.achieve("nothingHappened");
		this.events.onSay("house.say.tidied");
	}

	/** Makes everything jump. */
	shake() {
		if (!this.room || this.staging) return;
		this.sound.boom();
		this.camera.shake(1);
		this.room.shakenAt = this.room.time;
		for (const { body, isGuided } of this.room.items) {
			if (isGuided) continue;
			const mass = body.mass();
			body.applyImpulse(
				{ x: randomBetween(-3, 3) * mass, y: randomBetween(4, 8) * mass, z: randomBetween(-2, 3) * mass },
				true
			);
			const spin = () => randomBetween(-0.4, 0.4) * mass;
			body.applyTorqueImpulse({ x: spin(), y: spin(), z: spin() }, true);
		}
	}

	setGiftReady(ready: boolean) {
		if (this.room) this.room.giftReady = ready;
	}

	/** Walks to a door, if there is one, before changing rooms. Follow with `enterRoom` or `stay`. */
	async walkOut(side?: Side) {
		this.hand?.cancel();
		this.showTag(null);
		this.staging = true;
		this.camera.beginStage();
		const doorway = side && this.room?.doorways.get(side);
		if (!doorway) return;
		const { front, inwards } = doorway;
		await Promise.all([
			doorway.swing(true),
			this.camera.moveTo(front.clone().addScaledVector(inwards, 3.2).add(vec(0, 0.3, 0)), front, 0.9),
		]);
	}

	/** The change of room did not happen. */
	async stay() {
		this.room?.doorways.forEach((doorway) => void doorway.swing(false));
		await this.camera.endStage();
		this.staging = false;
	}

	/** Changes to another room, coming in by one of its doors. Ready to be seen once it resolves. */
	async enterRoom(visit: RoomVisit, from?: Side) {
		this.tweens.clear();
		this.room?.sayGoodbye();
		this.leave();
		this.enter(visit);
		await this.setFigures(visit.figures, visit.places);
		if (this.disposed) return;
		const doorway = from && this.room!.doorways.get(from);
		if (doorway) this.camera.arriveAt(doorway.front.x);
		this.staging = false;
		this.itemsMoved = true;
		this.lastTime = performance.now();
	}

	/** What the room is dressed up for. */
	get festivity() {
		return this.room?.festivity ?? null;
	}

	/** Builds the room again, with the ornaments of the visit. */
	async redress(visit: RoomVisit) {
		const isGiftReady = this.room?.giftReady ?? false;
		await this.enterRoom(visit);
		this.setGiftReady(isGiftReady);
	}

	/** Shows a parcel being brought. Only in the room where they are left. */
	receiveParcel(): Promise<void> {
		return this.present((room, delivery) => delivery.arrive(room));
	}

	/**
	 * Opens the parcel. `onOpened` is called when the person manages to, before
	 * the animation, so nothing is lost if they leave.
	 */
	openParcel(figure: Figure, onOpened: () => void): Promise<void> {
		return this.present(async (room, delivery) => {
			this.onGiftOpened = onOpened;
			// While the tape is peeled, so that it comes out at once
			void this.library.load(figure);
			await delivery.open(room, figure);
		});
	}

	/** Runs a scene that nothing should interrupt. */
	private present(scene: (room: LiveRoom, delivery: Delivery) => Promise<void>): Promise<void> {
		const { room } = this;
		const delivery = room?.definition.delivery;
		if (!room || !delivery || this.staging) return Promise.resolve();
		this.hand?.cancel();
		this.showTag(null);
		this.staging = true;
		this.isPresenting = true;
		this.camera.beginStage();
		const presented = scene(room, delivery).finally(() => {
			this.onGiftOpened = undefined;
			this.isPresenting = false;
			if (this.tweens.isSkipping) {
				this.tweens.endSkip();
				this.sound.endHush();
				// Nothing was seen moving, but it is all somewhere else
				room.hasOldShadows = true;
			}
			this.staging = false;
		});
		this.presenting = presented.catch(() => {});
		return presented;
	}

	/** Goes to the end of the scene of the parcel: everything it does is done, but not seen or heard. */
	skipScene() {
		if (!this.isPresenting) return;
		this.sound.hush();
		this.tweens.skip();
		this.gesture?.complete();
	}

	holdGesture(on: boolean) {
		if (this.gesture) this.gesture.holding = on;
	}

	cancelGesture() {
		this.gesture?.cancel();
	}

	dispose() {
		if (this.disposed) return;
		this.disposed = true;
		for (const gesture of WAKING) window.removeEventListener(gesture, this.wakeSound, { capture: true });
		this.view.renderer.setAnimationLoop(null);
		this.view.canvas.removeEventListener("webglcontextlost", this.onContextLost);
		this.resizing.disconnect();
		this.tweens.clear();
		this.leave();
		this.camera.dispose();
		this.library.dispose();
		this.sound.dispose();
		this.outline.dispose();
		this.view.dispose();
	}

	private enter({ room: definition, progress, sky, festivity }: RoomVisit) {
		const room = (this.room = new LiveRoom(definition, {
			camera: this.camera,
			tweens: this.tweens,
			sound: this.sound,
			text: this.options.text,
			askGesture: (request) => this.askGesture(request),
			playGame: (controls, play) => this.playGame(controls, play),
			openScreen: (id, approach, surface) => this.openScreen(id, approach, surface),
			addFigure: (figure, position, facing) => this.addFigure(figure, position, facing),
			discard: (item) => this.removeFigure(item),
			reveal: (figure) => this.events.onReveal(figure),
			notice: (key, params) => this.events.onNotice(key, params),
			openParcel: () => this.staging || this.events.onOpenParcel(),
			leaveBy: (side) => this.staging || this.events.onLeave(side),
			sendFigure: (item, side) => {
				const figure = item.figure!;
				this.takeOut(figure.id);
				this.events.onSend(figure, side);
			},
			achieve: this.events.onAchieve,
		}, progress, sky, festivity));
		this.acrylic = createAcrylic();
		Object.values(this.acrylic).forEach((material) => room.materials.keep(material));

		const { canvas } = this.view;
		const { onSay: say } = this.events;
		const hand = (this.hand = new Hand(room, {
			highlight: this.setHighlight,
			say,
			change: (held) => {
				this.showTag(null);
				if (held) this.events.onHandled();
				else {
					this.events.onCarry(null);
					this.events.onTapHold(null);
				}
			},
		}));
		const isEnabled = () => !this.staging;
		this.pointer = new PointerInput({
			canvas, room, hand, isEnabled, gesture: () => this.gesture, game: () => this.game, onTapItem: (item) => this.tapItem(item),
			isTapping: () => this.movesByTap,
			onTapHold: (item) => {
				if (item.figure) {
					room.achieve("firstContact");
					say("house.say.held", { name: item.figure.name });
				}
				this.events.onTapHold({ figure: item.figure });
			},
			onTapPlaced: ({ figure }) => figure && say("house.say.placed", { name: figure.name }),
			onCarry: this.events.onCarry, onDrop: this.events.onDrop, isKeeping: () => this.keepsOnTap, highlight: this.setHighlight,
			hover: (target) => {
				this.outline.point(target);
				// Starts at once, even if the room is drawing few frames
				this.outlineChanging = true;
			},
		});
		const keyboard = new KeyboardInput({
			canvas, room, hand, isEnabled, highlight: this.setHighlight, showName: (item) => this.showTag(item), say, keep: this.events.onKeep,
			isKeeping: () => this.keepsOnTap,
		});
		this.inputs = [this.pointer, keyboard];

		this.options.onRoomBuilt?.(room);
		this.view.show(room);
		this.camera.enter(definition);
		this.events.onObjects(room.tappables);
	}

	private leave() {
		this.inputs.forEach((input) => input.dispose());
		this.inputs = [];
		this.game = null;
		this.isCovered = false;
		this.highlighted = null;
		this.tagged = null;
		this.outline.clear();
		this.room?.dispose();
		this.room = undefined;
	}

	private readonly wakeSound = () => this.sound.wake();

	private start() {
		// Some browsers allow it if the page was already in use before reloading
		this.sound.wake(false);
		for (const gesture of WAKING) window.addEventListener(gesture, this.wakeSound, { capture: true, passive: true });
		this.resizing.observe(this.options.container);
		this.lastTime = performance.now();
		this.view.renderer.setAnimationLoop(this.onFrame);
	}

	private readonly onFrame = (now: number) => {
		const interval = Math.max(0, (now - this.lastTime) / 1000);
		this.lastTime = now;
		this.sinceDrawn += interval;
		const { room } = this;
		if (!room || this.isCovered) return;

		if (this.adaptsQuality && this.speed.isStruggling(interval) && this.quality !== "low") this.setQuality(lowerQuality(this.quality));

		// With everything still, phones draw half of the frames
		const idle = !this.itemsMoved && !this.viewMoved && !this.outlineChanging && !this.tweens.active && !this.gesture && !this.staging;
		if (idle && this.sinceDrawn < 1 / QUALITY[this.quality].idleFps - 0.004) return;
		const dt = Math.min(this.sinceDrawn, 0.05);
		this.sinceDrawn = 0;

		this.tweens.update(dt);
		this.pointer?.update(dt);
		this.hand?.update(dt);
		if (this.gesture) this.events.onGestureProgress(this.gesture.update(dt));
		room.update(dt);
		this.viewMoved = this.camera.update(dt);
		this.moveTag(dt);
		if (this.staging || this.isHolding) this.outline.point(null);
		this.outlineChanging = this.outline.update(dt);

		const itemsMove = room.isMoving;
		// Tweens move doors and the like
		if (itemsMove || this.itemsMoved || this.tweens.active || room.hasOldShadows) this.view.refreshShadows();
		room.hasOldShadows = false;
		if (this.itemsMoved && !itemsMove) this.events.onRest();
		this.itemsMoved = itemsMove;

		this.camera.withShake(dt, () => {
			this.view.render(dt);
			this.outline.draw(this.view.camera);
		});
	};

	private readonly onContextLost = (event: Event) => {
		event.preventDefault();
		this.view.renderer.setAnimationLoop(null);
		this.events.onLost();
	};

	private async addFigure(figure: Figure, position: ReturnType<typeof vec>, facing = 0) {
		const { image, cutout } = await this.library.load(figure);
		const { mesh, shapes, options } = buildFigure(figure, cutout, image, this.acrylic!);
		return this.room!.loose(mesh, shapes, position, options, facing);
	}

	private removeFigure(item: Item) {
		if (this.hand?.held === item) this.hand.cancel();
		if (this.highlighted === item) this.setHighlight(null);
		if (this.tagged?.item === item) this.showTag(null);
		this.library.release(item.figure!.id);
		this.room!.remove(item);
	}

	private async playGame(controls: GameControls, play: () => Promise<void>) {
		if (this.staging) return;
		this.hand?.cancel();
		this.showTag(null);
		this.staging = true;
		this.camera.beginStage();
		this.game = controls;
		this.events.onGame(controls);
		await play();
		this.game = null;
		this.events.onGame(null);
		await this.camera.endStage(0.9);
		this.staging = false;
		// The buttons of the game are gone
		if (document.activeElement === document.body) this.focus();
	}

	private async openScreen(id: ScreenId, approach: () => Promise<void>, surface?: TouchSurface) {
		if (this.staging) return;
		this.hand?.cancel();
		this.showTag(null);
		this.staging = true;
		this.camera.beginStage();
		await approach();
		await new Promise<void>((close) => {
			// The others are seen with the room behind
			this.isCovered = id === "telescope";
			const uncover = () => {
				this.isCovered = false;
			};
			this.events.onScreen({ id, sound: this.sound, close, uncover, surface });
		});
		this.isCovered = false;
		this.events.onScreen(null);
		await this.camera.endStage(0.9);
		this.staging = false;
		// What had it is gone with the screen
		this.focus();
	}

	private askGesture(request: GestureRequest) {
		if (this.tweens.isSkipping) {
			this.onGiftOpened?.();
			return Promise.resolve(true);
		}
		return new Promise<boolean>((resolve) => {
			this.gesture = new Gesture(request, (done) => {
				this.gesture = null;
				this.events.onGesture(null);
				if (done) this.onGiftOpened?.();
				resolve(done);
			});
			this.events.onGesture(request);
		});
	}

	/** Figures say their name and stand up; the rest just hops. */
	private tapItem(item: Item) {
		if (this.keepsOnTap && item.figure) return this.events.onKeep(item.figure);
		const room = this.room!;
		if (!item.figure) {
			item.body.applyImpulse(vec(0, item.body.mass() * 5, 0), true);
			return this.sound.knock(item.material, 2);
		}
		this.showTag(item);
		this.sound.pickUp();
		const spot = item.position.clone();
		const surface = room.surfaceBelow(vec(spot.x, spot.y + 0.3, spot.z), 0.1);
		if (surface) spot.y = surface.y + 0.01;
		void item.flyTo(spot, room.facingFrom(spot), item.isUpright ? { arc: 0.45, duration: 0.34 } : { arc: 0.9, duration: 0.45 });
	}

	private readonly setHighlight = (item: Item | null) => {
		if (item === this.highlighted) return;
		if (this.highlighted) highlight(this.highlighted.mesh, this.acrylic!, false);
		if (item) highlight(item.mesh, this.acrylic!, true);
		this.highlighted = item;
	};

	private showTag(item: Item | null) {
		this.tagged = item && { item, left: TAG_SECONDS };
		if (item?.figure) this.room!.achieve("firstContact");
		this.events.onTag(item?.figure ?? null);
	}

	private moveTag(dt: number) {
		if (!this.tagged) return;
		this.tagged.left -= dt;
		if (this.tagged.left <= 0) return this.showTag(null);
		const { position, height } = this.tagged.item;
		const { x, y } = position.clone().setY(position.y + height + 0.2).project(this.view.camera);
		const { clientWidth, clientHeight } = this.view.canvas;
		const left = ((x + 1) / 2) * clientWidth;
		const top = ((1 - y) / 2) * clientHeight;
		this.options.tag.style.transform = `translate(calc(${left}px - 50%), calc(${top}px - 100%))`;
	}
}
