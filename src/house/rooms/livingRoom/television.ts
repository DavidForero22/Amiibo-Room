import {
	CanvasTexture,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	PointLight,
	SRGBColorSpace,
	type Vector3,
} from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";
import { COMING_BACK, createStrangeSignal, CUT } from "./strangeSignal";
import { drawScreen, drawTestCard, SCREEN_SIZE } from "./televisionPicture";

const CABINET = { width: 4.6, height: 1.1, depth: 1.5 };
const SET = { width: 3.05, height: 2.45, depth: 1.35 };
/** What its light looks like with each picture. */
const GLOW = { usual: 0x8ff0d0, snow: 0xb9bcc4, strange: 0xcfc98a };
/** Seconds of the strange signal that have to be seen. */
const ENOUGH = 10;
/** Seconds between two pictures: a clock needs few, and the strange signal is a film. */
const PACE = { usual: 0.4, film: 0.05 };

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
	isOn: () => boolean;
	/** Next to the set, on its cabinet or on the floor. */
	isBeside: (point: Vector3) => boolean;
}

/** Old television on its cabinet, with a test card that tells the time. At 3:33 it comes on by itself, and it is not the test card. */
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

	const screenAt = { x: set.x - 0.18, y: set.y + 0.04 };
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
	const knobX = set.x + 1.3;
	const dial = room.decor(materials.cylinder(0.13, 0.13, 0.12), knobs, [knobX, set.y + 0.72, front + 0.045], {
		rotation: [Math.PI / 2, 0, 0],
	});
	const mark = new Mesh(materials.box(0.04, 0.05, 0.2, 0.01), materials.plastic(0xe0452f));
	mark.position.y = 0.06;
	dial.add(mark);
	room.decor(materials.cylinder(0.13, 0.13, 0.12), knobs, [knobX, set.y + 0.27, front + 0.045], {
		rotation: [Math.PI / 2, 0, 0],
	});
	for (let i = 0; i < 6; i++) {
		room.decor(materials.box(0.3, 0.03, 0.03, 0.01), materials.matte(0x111111), [knobX, base + 0.45 + i * 0.09, front + 0.015], {
			castShadow: false,
		});
	}

	const light = new PointLight(GLOW.usual, 14, 8, 1.5);
	light.position.set(set.x, 2.5, front + 1.1);
	const power = room.switchable({ lights: [light] });
	let untilNextDraw = 0;

	const signal = createStrangeSignal(canvas);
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
		light.color.set(isStrange ? (onAir < CUT ? GLOW.snow : GLOW.strange) : isBack ? GLOW.usual : GLOW.snow);
		drawScreen(canvas, power.on ? (context) => {
			if (isStrange) signal.draw(onAir, reducedMotion);
			else if (isBack) drawTestCard(context);
			else signal.drawEnd(over, reducedMotion);
		} : undefined);
		texture.needsUpdate = true;
	};

	return {
		label: "house.livingRoom.objects.television",
		touch: [shell, screen],
		onTap: () => {
			power.toggle();
			untilNextDraw = onAir = nextSyllable = 0;
			room.sound.clunk();
			if (isStrange && power.on) room.sound.snow(CUT);
		},
		onFrame: (dt) => {
			watch(dt);
			untilNextDraw -= dt;
			if (untilNextDraw > 0) return;
			untilNextDraw = isStrange || over < COMING_BACK ? PACE.film : PACE.usual;
			draw();
		},
		api: { isOn: () => power.on, isBeside: (point) => Math.hypot(point.x - x, point.z - z) < CABINET.width / 2 + 0.3 },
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
