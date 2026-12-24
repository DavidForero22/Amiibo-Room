import { MeshBasicMaterial, PlaneGeometry, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { approach, clamp, vec } from "../../engine/math";
import type { Rub } from "../../engine/sound";
import { faucet } from "../../objects/faucet";
import { bathtub } from "./bathtub";
import { APPARITION } from "./glass/apparition";
import { timesWritten, writeBoo } from "./glass/handwriting";
import { createMistedGlass, GLASS_PIXELS } from "./glass/mistedGlass";
import { globeLamp } from "./globeLamp";
import { shower } from "./shower";

const SIZE = { width: 2.7, height: 2.2 };
/** Mist for each tap with hot water that is open: none, one, two or three. */
const MIST = [0, 0.42, 0.8, 1];
/** From this on a finger leaves a mark. */
const WRITABLE = 0.6;
/** With less than this, what was written is gone. */
const FADED = 0.25;
/** It takes longer to clear than to mist up. */
const SPEED = { misting: 0.7, clearing: 0.16 };
/** Seconds without writing to take a word as finished. */
const PAUSE = 0.7;
/** Widths of the mirror per second a hurried finger does. */
const FAST = 2.2;
/** What the glass reflects with the lamps off, and what each one adds. */
const LIGHT = { none: 0.3, ceiling: 0.45, own: 0.25 };
/** From afar it is only drawn again this often. */
const FAR_SECONDS = 0.2;

interface MirrorOptions {
	frame: number;
	light: number;
	litAt: number;
}

interface MirrorApi {
	/** Somebody has written on the mist and it is still there. */
	isDrawnOn: () => boolean;
}

/** It mists up with each open tap. Tap it to go up to it and write with a finger. `at` is its middle, on the wall. */
export const mirror = defineObject<MirrorOptions, MirrorApi>((room, at, { frame, light, litAt }) => {
	const { materials, sound, tweens, camera } = room;
	const { x, y, z } = at;
	const { width, height } = SIZE;
	const label = "house.bathroom.objects.mirror";
	const front = z + 0.105;

	room.decor(materials.box(width + 0.2, height + 0.2, 0.1, 0.05), materials.plastic(frame, { metalness: 0.5 }), [x, y, z + 0.05]);
	const picture = materials.paint(GLASS_PIXELS.width, GLASS_PIXELS.height, () => {});
	const glass = createMistedGlass((picture.image as HTMLCanvasElement).getContext("2d")!);
	const pane = room.decor(new PlaneGeometry(width, height), new MeshBasicMaterial({ map: picture }), [x, y, front], { castShadow: false });

	const bar = materials.glow(light, 2.6);
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.12, height - 0.3, 0.12, 0.05), bar, [x + side * (width / 2 + 0.28), y, z + 0.12], { castShadow: false });
	}
	const lamp = new PointLight(light, 5, 8, 1.5);
	lamp.position.set(x, y, z + 2.6);
	const own = room.lamp({ lights: [lamp], glows: [bar], litAt, label });

	let lit = 1;
	let isClose = false;
	let isPressed = false;
	let leaning = 0;
	/** Second of the apparition, while it lasts. */
	let scene: number | null = null;
	/** Seconds since the finger moved, and strokes there were the last time they were read. */
	let quiet = 0;
	let read = 0;
	/** The finger on the glass, which writes or not, and how far it has gone since the last frame. */
	let finger: { rub: Rub; across: number; down: number; travelled: number } | null = null;
	let speed = 0;
	let untilDrawn = 0;
	const isNight = () => room.sky.sunHeight < 0;
	const openTaps = () => [room.get(bathtub).isOpen(), room.get(faucet).isRunning(), room.get(shower).isRunning()].filter(Boolean).length;

	const lift = () => {
		if (isPressed) glass.lift();
		isPressed = false;
		finger?.rub.stop();
		finger = null;
		speed = 0;
	};
	room.onLeave(lift);
	const point = (screenX: number, screenY: number, isDown: boolean) => {
		const spot = camera.pointOnWall(screenX, screenY, front);
		const across = (spot.x - x) / width + 0.5;
		const down = (y + height / 2 - spot.y) / width;
		leaning = clamp(across * 2 - 1, -1, 1);
		const isOutside = across < 0 || across > 1 || down < 0 || down > height / width;
		if (!isDown || isOutside || scene !== null) return lift();
		if (finger) {
			finger.travelled += Math.hypot(across - finger.across, down - finger.down);
			finger.across = across;
			finger.down = down;
		} else {
			finger = { rub: sound.glassRub(), across, down, travelled: 0 };
			sound.glassTap(glass.mist);
		}
		if (glass.mist < WRITABLE) return;
		quiet = 0;
		if (!isPressed) glass.press(across, down);
		else if (!glass.drag(across, down)) return;
		isPressed = true;
	};
	/** The finger writes by itself, one line under the other. */
	const write = () => {
		if (scene !== null || glass.mist < WRITABLE) return;
		if (glass.strokes.length >= 9) glass.reset(true);
		for (const [first, ...rest] of writeBoo(0.12, 0.08 + (glass.strokes.length / 3) * 0.23, 0.15)) {
			glass.press(...first);
			rest.forEach((spot) => glass.drag(...spot));
			glass.lift();
		}
		quiet = 0;
		sound.squeak();
	};

	const readAloud = () => {
		read = glass.strokes.length;
		const times = timesWritten(glass.strokes);
		if (times < 2 || !isNight()) return;
		if (times > 2) scene = 0;
		else {
			// Better not to go on
			sound.buzz();
			if (!tweens.reducedMotion) void tweens.wait(0.12).then(() => (room.power = 1));
			if (!tweens.reducedMotion) room.power = 0.55;
		}
	};
	const haunt = (dt: number) => {
		const before = scene!;
		const now = before + dt;
		scene = now;
		const passes = (second: number) => before < second && now >= second;
		for (const [second, noise] of APPARITION.noises) if (passes(second)) sound[noise]();
		room.power = APPARITION.powerAt(now, tweens.reducedMotion);
		if (passes(APPARITION.goneAt)) glass.reset(false);
		if (now > APPARITION.mistsFrom) glass.creepIn(clamp((now - APPARITION.mistsFrom) / 2.5, 0, 1), dt);
		if (now < APPARITION.seconds) return;
		scene = null;
		room.power = 1;
		glass.reset(true);
		read = 0;
		room.achieve("onYourRight");
	};

	return {
		label,
		touch: [pane],
		onTap: () => {
			sound.whoosh(8);
			isClose = true;
			const eye = vec(x, y, front + (camera.slides ? 5.3 : 4.5));
			void room.openScreen("mirror", () => camera.moveTo(eye, vec(x, y, front), 0.9), { point, lift, write }).then(() => {
				lift();
				isClose = false;
			});
		},
		onFrame: (dt) => {
			if (finger) {
				speed = approach(speed, clamp(finger.travelled / Math.max(dt, 0.001) / FAST, 0, 1), 18, dt);
				finger.travelled = 0;
				// It only squeaks where it can write
				finger.rub.move(glass.mist < WRITABLE ? 0 : speed, glass.mist);
			}
			const goal = MIST[openTaps()];
			const before = glass.mist;
			if (scene === null) glass.mist = approach(glass.mist, goal, goal > glass.mist ? SPEED.misting : SPEED.clearing, dt);
			if (glass.mist < FADED && glass.strokes.length) glass.reset(true);
			if (!glass.strokes.length) read = 0;
			quiet += dt;
			if (scene !== null) haunt(dt);
			else if (!isPressed && quiet > PAUSE && glass.strokes.length !== read) readAloud();

			const wasLit = lit;
			lit = approach(lit, LIGHT.none + (room.get(globeLamp).isOn() ? LIGHT.ceiling : 0) + (own.on ? LIGHT.own : 0), 8, dt);
			const wasClose = glass.closeness;
			glass.closeness = approach(wasClose, isClose ? 1 : 0, 4, dt);
			glass.leanTo(tweens.reducedMotion ? 0 : leaning, dt);
			untilDrawn -= dt;
			const isChanging = Math.abs(glass.mist - before) > 1e-5 || Math.abs(glass.closeness - wasClose) > 1e-4 || Math.abs(lit - wasLit) > 1e-3;
			if (!isClose && scene === null && (untilDrawn > 0 || (!isChanging && untilDrawn > -5))) return;
			untilDrawn = FAR_SECONDS;
			glass.step(dt);
			glass.draw(isNight(), Math.max(lit * room.power, scene === null ? 0 : APPARITION.gloomAt(scene)), scene);
			picture.needsUpdate = true;
		},
		api: { isDrawnOn: () => glass.strokes.length > 0 },
	};
});
