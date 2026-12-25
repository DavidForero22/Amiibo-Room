import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, MeshStandardMaterial, PlaneGeometry, Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import { bow } from "../../objects/festive/ornaments";
import { FESTIVE_COLORS } from "../../objects/festive/palette";
import { Trimmings } from "../../objects/festive/Trimmings";
import { easeOutBack, lerp, linear, vec, type Easing } from "../../engine/math";

const SIZE = { width: 1.55, height: 1.1, depth: 1.25 };
export const PARCEL_HEIGHT = SIZE.height;
const WALL = 0.05;
/** Seconds between the little jumps it gives while it waits. */
const RESTLESS = 4.5;

/** The bounces after it falls: how high, how long, and how crooked it still is at the end of each. */
const BOUNCES = [
	{ lift: 0.55, seconds: 0.36, crooked: 0.3 },
	{ lift: 0.16, seconds: 0.2, crooked: 0.08 },
	{ lift: 0.04, seconds: 0.11, crooked: 0 },
];

const gather: Easing = (t) => t ** 2.4;

/** How a box is turned in the air: over itself towards the door, around, and sideways. */
export interface Tilt {
	tumble: number;
	turn: number;
	roll: number;
}

interface ParcelOptions {
	cardboard: number;
	tape: number;
}

export interface Parcel {
	/** On the doormat. */
	home: Vector3;
	/** Keeps it in sight whatever the collection says, during a scene. */
	setStaged: (staged: boolean) => void;
	/** Moves it so that its lowest corner is at that height. Only during a scene. */
	put: (position: Vector3, tilt: Tilt) => void;
	/** From where it fell, it bounces until it is flat on the doormat. */
	bounce: (from: Vector3, tilt: Tilt, onHit: (strength: number) => void) => Promise<void>;
	/** It gives a little under its own weight. */
	settle: () => Promise<void>;
	/** Peels the tape off, from 0 to 1, while the box struggles. */
	peel: (progress: number) => void;
	/** The tape is off: it stops struggling. */
	unseal: () => void;
	/** Turns the flaps outwards: 0 is shut. */
	open: (angle: number) => void;
	/** Flattens it, or stretches it if negative, leaning to a side. */
	press: (amount: number, lean?: number) => void;
	/** It folds away, empty. */
	vanish: () => Promise<void>;
}

/** A cardboard box on the doormat, only there while a figure waits inside. */
export const parcel = defineObject<ParcelOptions, Parcel>((room, at, { cardboard, tape }) => {
	const { materials, sound, tweens } = room;
	const { width, height, depth } = SIZE;
	const box = new Group();
	box.position.copy(at);
	room.group.add(box);
	const part = { parent: box };
	const wrapping = room.festivity && FESTIVE_COLORS[room.festivity].wrapping;
	const paper = materials.matte(wrapping?.paper ?? cardboard, { roughness: wrapping ? 0.6 : 0.9 });

	const body = [
		room.decor(materials.box(width, WALL, depth, 0.01), paper, [0, WALL / 2, 0], part),
		...[-1, 1].map((side) => room.decor(materials.box(width, height, WALL, 0.015), paper, [0, height / 2, (side * (depth - WALL)) / 2], part)),
		...[-1, 1].map((side) => room.decor(materials.box(WALL, height, depth, 0.015), paper, [(side * (width - WALL)) / 2, height / 2, 0], part)),
	];
	const label = new MeshStandardMaterial({ map: materials.paint(128, 96, drawLabel), roughness: 0.8 });
	room.decor(new PlaneGeometry(0.6, 0.45), label, [0.35, height * 0.55, depth / 2 + 0.005], { ...part, castShadow: false });
	const strip = materials.plastic(wrapping?.ribbon ?? tape, { roughness: 0.45 });
	room.decor(materials.box(0.24, 0.34, 0.012, 0.004), strip, [0, height - 0.17, depth / 2 + 0.004], part);

	const flaps = [-1, 1].map((side) => {
		const hinge = new Group();
		hinge.position.set((side * width) / 2, height, 0);
		box.add(hinge);
		const flap = room.decor(materials.box(width / 2, 0.035, depth, 0.01), paper, [(-side * width) / 4, 0.02, 0], { parent: hinge });
		return { side, hinge, flap };
	});
	// It shrinks towards the back, as if pulled from the front
	const seal = new Group();
	seal.position.set(0, height + 0.045, -depth / 2);
	box.add(seal);
	room.decor(materials.box(0.24, 0.014, depth, 0.004), strip, [0, 0, depth / 2], { parent: seal });
	if (wrapping) {
		// The ribbon goes around the box, and its bow comes off with the tape
		room.decor(materials.box(width + 0.02, 0.2, depth + 0.02, 0.01), strip, [0, height * 0.34, 0], part);
		const knot = new Trimmings(room, seal);
		bow(knot, [0, 0.2, depth - 0.12], 1.35, wrapping.ribbon);
		knot.hang();
	}

	const obstacle = room.collider(ColliderDesc.cuboid(width / 2, height / 2, depth / 2), [at.x, at.y + height / 2, at.z]);
	const show = (visible: boolean) => {
		box.visible = visible;
		obstacle.setEnabled(visible);
	};
	const open = (angle: number) => {
		for (const { side, hinge } of flaps) hinge.rotation.z = -side * angle;
	};
	const reset = () => {
		box.position.copy(at);
		box.rotation.set(0, 0, 0);
		box.scale.setScalar(1);
		seal.visible = true;
		seal.scale.z = 1;
		open(0);
	};

	const middle = new Vector3();
	const put = (position: Vector3, { tumble, turn, roll }: Tilt) => {
		box.rotation.set(tumble, turn, roll);
		box.updateMatrix();
		const { elements } = box.matrix;
		const reach = (Math.abs(elements[1]) * width + Math.abs(elements[5]) * height + Math.abs(elements[9]) * depth) / 2;
		// It turns around its middle, although its origin is at the bottom
		middle.set(0, height / 2, 0).applyEuler(box.rotation);
		box.position.copy(position).sub(middle);
		box.position.y += reach;
	};
	const squash = (amount: number) => box.scale.set(1 + amount * 0.5, 1 - amount, 1 + amount * 0.5);

	let isStaged = false;
	let isThere = false;
	let nextJump = RESTLESS;
	show(false);

	return {
		label: "house.outside.objects.parcel",
		touch: [...body, ...flaps.map(({ flap }) => flap)],
		onTap: () => {
			if (room.giftReady) return room.openParcel();
			sound.tick();
			room.notice("house.say.noParcel");
		},
		onFrame: () => {
			if (isStaged) return;
			if (room.giftReady !== isThere) {
				isThere = room.giftReady;
				reset();
				show(isThere);
				nextJump = room.time + RESTLESS;
				// Besides looking well, a tween is what gets the shadows redrawn
				void tweens.run(0.35, (t) => box.scale.setScalar(isStaged ? 1 : t), easeOutBack);
			}
			if (!isThere || room.time < nextJump || tweens.active || tweens.reducedMotion) return;
			nextJump = room.time + RESTLESS;
			void tweens.run(0.5, (t) => {
				if (isStaged) return;
				box.position.y = at.y + Math.abs(Math.sin(t * Math.PI * 2)) * 0.13 * (1 - t);
				box.rotation.z = Math.sin(t * Math.PI * 4) * 0.045 * (1 - t);
			}, linear);
		},
		api: {
			home: at.clone(),
			setStaged: (staged) => {
				isStaged = staged;
				isThere = staged || room.giftReady;
				reset();
				show(isThere);
			},
			put,
			bounce: async (from, tilt, onHit) => {
				let before = 1;
				for (const { lift, seconds, crooked } of BOUNCES) {
					const start = before;
					await tweens.run(seconds, (t) => {
						const left = lerp(start, crooked, t);
						const spot = vec().lerpVectors(at, from, left);
						spot.y = at.y + 4 * lift * t * (1 - t);
						squash(0);
						put(spot, { tumble: tilt.tumble * left, turn: tilt.turn * left, roll: tilt.roll * left });
						squash(Math.max(0, 1 - t * 4) * 0.22 * start);
					}, linear);
					onHit(lift);
					before = crooked;
				}
			},
			settle: () => {
				box.rotation.set(0, 0, 0);
				box.position.copy(at);
				return tweens.run(0.4, (t) => squash(Math.sin(t * Math.PI * 3) * (1 - t) * 0.12), linear);
			},
			peel: (progress) => {
				seal.scale.z = Math.max(0.001, 1 - progress);
				const struggle = tweens.reducedMotion ? 0 : progress;
				box.rotation.z = Math.sin(room.time * 34) * 0.018 * struggle;
				box.rotation.y = Math.sin(room.time * 23) * 0.025 * struggle;
			},
			unseal: () => {
				seal.visible = false;
				box.rotation.set(0, 0, 0);
			},
			open,
			press: (amount, lean = 0) => {
				squash(amount);
				box.rotation.z = lean;
			},
			vanish: () => tweens.run(0.3, (t) => {
				const width = Math.max(0.001, 1 + 0.1 * Math.sin(t * Math.PI) - t);
				box.scale.set(width, Math.max(0.001, 1 - t), width);
			}, gather),
		},
	};
});

/** An address nobody can read and a bar code. */
const drawLabel = (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.fillStyle = "#f1e8d4";
	context.fillRect(0, 0, width, height);
	context.fillStyle = "#3a2b26";
	[62, 84, 46].forEach((length, i) => context.fillRect(10, 12 + i * 12, length, 5));
	for (let x = 10; x < width - 12; x += 7) context.fillRect(x, 56, 2 + ((x * 7) % 4), 28);
};

/** Where to look at the parcel from. */
export const viewOf = (home: Vector3) => ({ from: home.clone().add(vec(1.5, 2, 6.2)), to: home.clone().add(vec(0.1, 0.95, 0)) });
