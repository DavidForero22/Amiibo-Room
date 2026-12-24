import {
	CanvasTexture,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	PointLight,
	Quaternion,
	SRGBColorSpace,
	Vector3,
} from "three";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { easeInOutSoft, randomBetween, vec } from "../../engine/math";
import { createPlayer } from "./player";
import { COMING_BACK, createStrangeSignal, CUT } from "./strangeSignal";
import { tape } from "./tape";
import { drawScreen, SCREEN_SIZE } from "./televisionPicture";

const CABINET = { width: 4.6, height: 1.1, depth: 1.5 };
const SET = { width: 3.05, height: 2.45, depth: 1.35 };
/** What its light looks like with each picture. */
const GLOW = { usual: 0x8ff0d0, snow: 0xb9bcc4, strange: 0xcfc98a };
/** Seconds of the strange signal that have to be seen. */
const ENOUGH = 10;
/** Seconds between two pictures: a clock needs few, and a film twenty-five each second. */
const PACE = { usual: 0.4, film: 0.04 };
/** Seconds a tape takes to get to the slot and to go in. */
const SWALLOW = { reach: 0.32, enter: 0.38 };
/** How far out a tape is left, to see that there is one. */
const PEEK = 0.09;
/** Half of what a tape measures from the label to the back. */
const HALF_TAPE = 0.28;
const LYING = new Quaternion();

/** The minute when something else comes in. */
const isStrangeTime = () => {
	const now = new Date();
	return now.getHours() === 3 && now.getMinutes() === 33;
};

interface TelevisionOptions {
	cabinet: number;
	doors: number;
}

interface TelevisionApi {
	/** Puts a tape in the slot, after throwing out the one that was there. @returns false if it cannot now. */
	insert: (item: Item) => boolean;
	/** Throws the tape out, with force. */
	eject: () => void;
	hasTape: () => boolean;
	/** Where the button to take the tape out goes. */
	button: Vector3;
}

/**
 * Old television on its cabinet, with a slot for tapes. Without one there is a test
 * card that tells the time. At 3:33 something else cuts in, whatever was on.
 */
export const television = defineObject<TelevisionOptions, TelevisionApi>((room, at, { cabinet, doors }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const wood = materials.matte(cabinet, { roughness: 0.55 });
	room.block([CABINET.width, CABINET.height, CABINET.depth], wood, [x, y + 0.56, z]);
	// The set takes up nearly all the top: things only fit to its right
	room.surfaces.push({
		y: y + 0.56 + CABINET.height / 2, left: x + 1.45, right: x + CABINET.width / 2,
		back: z - CABINET.depth / 2, front: z + CABINET.depth / 2, material: "wood",
	});
	for (const side of [-1.15, 1.15]) {
		room.decor(materials.box(2.1, 0.8, 0.05, 0.03), materials.matte(doors), [x + side, y + 0.56, z + 0.765]);
	}

	const base = y + CABINET.height + 0.02;
	const set = { x: x - 0.1, y: base + 1.23, z: z - 0.05 };
	const front = set.z + SET.depth / 2;
	const shell = room.block(
		[SET.width, SET.height, SET.depth], materials.plastic(0x33302f, { roughness: 0.5 }), [set.x, set.y, set.z],
		{ surface: "plastic", corner: 0.16 }
	);
	room.slotRow(
		[set.x - 0.95, base + SET.height + 0.02, set.z + 0.1], [set.x + 0.95, base + SET.height + 0.02, set.z + 0.1], 2
	);

	const screenAt = { x: set.x - 0.18, y: set.y + 0.12 };
	room.decor(materials.box(2.5, 2.02, 0.12, 0.05), materials.plastic(0x151413), [screenAt.x, screenAt.y, front]);
	const { canvas, texture } = createScreen();
	materials.keep(texture);
	const tube = new MeshStandardMaterial({
		color: 0x050505, roughness: 1, envMapIntensity: 0.1, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 1.5,
	});
	const screen = room.decor(curvedGlass(), tube, [screenAt.x, screenAt.y, front + 0.055], {
		castShadow: false, moves: true,
	});

	const knobs = materials.matte(0x6f675b);
	const slot = { x: screenAt.x, y: base + 0.18 };
	const flat = { castShadow: false };
	room.decor(materials.box(2.5, 0.28, 0.1, 0.04), materials.plastic(0x151413), [screenAt.x, slot.y, front]);
	room.decor(materials.box(0.84, 0.22, 0.02, 0.01), knobs, [slot.x, slot.y, front + 0.05], flat);
	room.decor(materials.box(0.72, 0.16, 0.02, 0.01), materials.matte(0x050505), [slot.x, slot.y, front + 0.055], flat);

	const knobX = set.x + 1.3;
	const dial = room.decor(materials.cylinder(0.13, 0.13, 0.12), knobs, [knobX, set.y + 0.72, front + 0.045], {
		rotation: [Math.PI / 2, 0, 0],
	});
	const mark = new Mesh(materials.box(0.04, 0.05, 0.2, 0.01), materials.plastic(0xe0452f));
	mark.position.y = 0.06;
	dial.add(mark);
	// Up here, because figures on the coffee table hide what is lower. Under it, the sign that everybody knows
	const button = vec(knobX, set.y + 0.32, front + 0.04);
	const cream = materials.matte(0xf3e3c8);
	room.decor(materials.cylinder(0.06, 0.06, 0.02, 3), cream, [knobX, button.y - 0.2, front + 0.005], {
		...flat, rotation: [Math.PI / 2, Math.PI, 0],
	});
	room.decor(materials.box(0.11, 0.022, 0.02, 0.005), cream, [knobX, button.y - 0.265, front + 0.005], flat);
	for (let i = 0; i < 6; i++) {
		room.decor(materials.box(0.3, 0.03, 0.03, 0.01), materials.matte(0x111111), [knobX, base + 0.45 + i * 0.09, front + 0.015], {
			castShadow: false,
		});
	}

	const light = new PointLight(GLOW.usual, 14, 8, 1.5);
	light.position.set(set.x, 2.5, front + 1.1);
	const power = room.switchable({ lights: [light] });
	let untilNextDraw = 0;

	const player = createPlayer(room);
	const signal = createStrangeSignal(canvas, player.draw);
	/** The tape in the slot. */
	let loaded: Item | undefined;
	let isBusy = false;
	const inside = vec(slot.x, slot.y, front + 0.055 + PEEK - HALF_TAPE);
	const outside = inside.clone().setZ(front + HALF_TAPE + 0.1);

	const eject = () => {
		if (!loaded) return room.sound.tick();
		loaded.put(outside, LYING);
		loaded.launch(
			vec(randomBetween(-2.6, 2.6), randomBetween(5, 7), randomBetween(12, 15)),
			vec(randomBetween(-9, -4), randomBetween(-5, 5), randomBetween(-4, 4))
		);
		loaded = undefined;
		player.unload();
		untilNextDraw = 0;
		room.sound.clunk();
		room.sound.pop();
		room.sound.whoosh(16);
		room.camera.shake(0.12);
	};
	const swallow = async (item: Item) => {
		const { film } = room.getAll(tape).find((one) => one.item === item)!;
		const from = { position: item.position.clone(), rotation: item.rotation.clone() };
		const isThere = await item.guideAlong(SWALLOW.reach, (t) =>
			item.put(from.position.clone().lerp(outside, t), from.rotation.clone().slerp(LYING, t)), easeInOutSoft);
		if (!isThere) return;
		if (loaded) eject();
		room.sound.knock("plastic", 3);
		if (!(await item.guideAlong(SWALLOW.enter, (t) => item.put(outside.clone().lerp(inside, t), LYING), easeInOutSoft))) return;
		loaded = item;
		item.isStowed = true;
		room.moveShadows();
		room.sound.clunk();
		player.load(film);
		if (!power.on) power.toggle();
		untilNextDraw = 0;
	};
	const insert = (item: Item) => {
		if (isBusy || item.isGuided) return false;
		isBusy = true;
		void swallow(item).finally(() => (isBusy = false));
		return true;
	};

	let isStrange = false;
	/** Seconds since the strange signal cut in, and since it was over. */
	let onAir = 0;
	let over = COMING_BACK;
	let watched = 0;
	let nextSyllable = 0;
	const watch = (dt: number) => {
		if (isStrange !== isStrangeTime()) {
			isStrange = !isStrange;
			untilNextDraw = onAir = nextSyllable = 0;
			player.pause();
			if (isStrange && !power.on) {
				power.toggle();
				room.sound.clunk();
			}
			if (!isStrange) over = 0;
			if (power.on) room.sound.snow(isStrange ? CUT : COMING_BACK);
		}
		over += dt;
		if (!isStrange || !power.on) return;
		onAir += dt;
		if (watched < ENOUGH && (watched += dt) >= ENOUGH) room.achieve("unknownSignal");
		if (onAir < nextSyllable || !signal.isSpeaking(onAir)) return;
		nextSyllable = onAir + randomBetween(0.085, 0.135);
		room.sound.babble();
	};
	const draw = () => {
		const { reducedMotion } = room.tweens;
		const isBack = over >= COMING_BACK;
		light.color.set(isStrange ? (onAir < CUT ? GLOW.snow : GLOW.strange) : isBack ? player.glow() ?? GLOW.usual : GLOW.snow);
		drawScreen(canvas, power.on ? (context) => {
			if (isStrange) signal.draw(onAir, reducedMotion);
			else if (isBack) player.draw(context);
			else signal.drawEnd(over, reducedMotion);
			const snow = isStrange ? 0 : player.snow();
			if (snow > 0) signal.drawSnow(room.time, snow, reducedMotion);
		} : undefined);
		texture.needsUpdate = true;
	};

	return {
		label: "house.livingRoom.objects.television",
		touch: [shell, screen],
		receives: "tape",
		onDropped: insert,
		dropPoint: outside.clone().setZ(outside.z + 0.25),
		onTap: () => {
			power.toggle();
			player.pause();
			untilNextDraw = onAir = nextSyllable = 0;
			room.sound.clunk();
			if (isStrange && power.on) room.sound.snow(CUT);
		},
		onFrame: (dt) => {
			watch(dt);
			if (power.on && !isStrange) player.play(dt);
			untilNextDraw -= dt;
			if (untilNextDraw > 0) return;
			untilNextDraw = isStrange || over < COMING_BACK || player.isPlaying() ? PACE.film : PACE.usual;
			draw();
		},
		api: { insert, eject, hasTape: () => loaded !== undefined, button },
	};
});

const createScreen = () => {
	const canvas = document.createElement("canvas");
	canvas.width = SCREEN_SIZE.width;
	canvas.height = SCREEN_SIZE.height;
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.generateMipmaps = false;
	return { canvas, texture };
};

/** The bulge of an old picture tube. */
const curvedGlass = () => {
	const width = 2.2;
	const height = 1.74;
	const geometry = new PlaneGeometry(width, height, 24, 20);
	const { position } = geometry.attributes;
	for (let i = 0; i < position.count; i++) {
		const across = position.getX(i) / (width / 2);
		const up = position.getY(i) / (height / 2);
		position.setZ(i, 0.13 * (1 - (across ** 2 + up ** 2) / 2));
	}
	geometry.computeVertexNormals();
	return geometry;
};
