import { ColliderDesc } from "@dimforge/rapier3d-compat";
import {
	CylinderGeometry, ExtrudeGeometry, InstancedMesh, MeshPhysicalMaterial, Object3D, Path, Shape, ShapeGeometry,
	SphereGeometry, TorusGeometry, type Vector3,
} from "three";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import type { LiveRoom } from "../../engine/LiveRoom";
import { clamp, randomBetween, UP, vec } from "../../engine/math";
import { createSteam } from "../../objects/steam";

const SIZE = { length: 4.2, depth: 2.4, height: 1.35, wall: 0.17, corner: 0.75 };
/** Height of its floor and of the water when it is full. */
const FLOOR = 0.34;
const FULL = 1.2;
const FILL_SECONDS = 6;
const DRAIN_SECONDS = 4;
const LEDGE = { height: 1.55, depth: 0.8 };
const BUBBLES = 46;
const GRAVITY = 19;

interface BathtubOptions {
	enamel: number;
	metal: number;
	ledge: number;
}

export interface Bathtub {
	/** Hot water is coming out. */
	isRunning: () => boolean;
	/** Its tap is open, although it stops by itself when full. */
	isOpen: () => boolean;
	/** From 0, empty, to 1, full. */
	fill: () => number;
	holds: (item: Item) => boolean;
}

/** Tap it to fill it or to pull the plug. Whatever is inside floats. `at` is the middle of its base. */
export const bathtub = defineObject<BathtubOptions, Bathtub>((room, at, { enamel, metal, ledge }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const { back } = room.definition.bounds;
	const { length, depth, height, wall, corner } = SIZE;
	const inside = { length: length - wall * 2, depth: depth - wall * 2 };
	const porcelain = materials.plastic(enamel, { roughness: 0.2 });
	const brass = materials.plastic(metal, { metalness: 0.7, roughness: 0.25 });

	const outline = roundedRectangle(new Shape(), length, depth, corner);
	outline.holes.push(roundedRectangle(new Path(), inside.length, inside.depth, corner - wall));
	const shell = room.decor(
		new ExtrudeGeometry(outline, { depth: height - 0.24, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 10 }),
		porcelain, [x, y + 0.19, z], { rotation: [-Math.PI / 2, 0, 0] }
	);
	room.obstacles.push(shell);
	const floor = room.block([inside.length + 0.1, 0.14, inside.depth + 0.1], porcelain, [x, y + FLOOR - 0.07, z], {
		surface: "floor", corner: 0.05,
	});
	for (const side of [-1, 1]) {
		room.collider(ColliderDesc.cuboid(length / 2, height / 2, wall / 2), [x, y + height / 2, z + (side * (depth - wall)) / 2]);
		room.collider(ColliderDesc.cuboid(wall / 2, height / 2, depth / 2), [x + (side * (length - wall)) / 2, y + height / 2, z]);
		for (const front of [-1, 1]) {
			room.decor(new SphereGeometry(0.17, 16, 12), brass, [x + side * (length / 2 - 0.6), y + 0.15, z + front * (depth / 2 - 0.45)]);
		}
	}

	// Behind it, a ledge for figures with the tap in the middle
	room.block([length + 0.3, LEDGE.height, LEDGE.depth], materials.matte(ledge, { roughness: 0.4 }), [
		x, y + LEDGE.height / 2, back + LEDGE.depth / 2,
	], { surface: "floor" });
	for (const side of [-1, 1]) {
		const spot = [y + LEDGE.height + 0.01, back + LEDGE.depth / 2 + 0.05] as const;
		room.slotRow([x + side * 0.85, ...spot], [x + side * 1.75, ...spot], 2);
	}
	const spout = buildTap(room, vec(x, y + LEDGE.height, back + 0.35), brass);

	const water = room.decor(
		new ShapeGeometry(roundedRectangle(new Shape(), inside.length, inside.depth, corner - wall), 10),
		new MeshPhysicalMaterial({ color: 0x6fc3c4, transparent: true, opacity: 0.72, roughness: 0.08, clearcoat: 1 }),
		[x, y + FLOOR, z], { rotation: [-Math.PI / 2, 0, 0], castShadow: false, moves: true }
	);
	const foam = buildFoam(room, inside);
	const steam = createSteam(room, 0.13);

	/** From 0, empty, to 1, full. */
	let fill = 0;
	let isFilling = false;
	let untilSound = 0;
	let untilSteam = 0;
	const level = () => y + FLOOR + (FULL - FLOOR) * fill;
	const isInside = ({ x: itemX, y: itemY, z: itemZ }: Vector3) =>
		Math.abs(itemX - x) < inside.length / 2 && Math.abs(itemZ - z) < inside.depth / 2 && itemY < y + height + 0.6;
	const show = () => {
		water.visible = fill > 0.01;
		water.position.y = level();
		foam.show(vec(x, level(), z), fill);
	};
	show();

	return {
		label: "house.bathroom.objects.bathtub",
		touch: [shell, floor, water, ...spout.parts],
		onTap: () => {
			isFilling = !isFilling;
			untilSound = 0;
			sound.clunk();
		},
		onFrame: (dt) => {
			const goal = isFilling ? 1 : 0;
			const isChanging = fill !== goal;
			if (isChanging) {
				fill = clamp(fill + (isFilling ? dt / FILL_SECONDS : -dt / DRAIN_SECONDS), 0, 1);
				show();
				untilSound -= dt;
				if (untilSound <= 0) {
					untilSound = isFilling ? 0.4 : 0.32;
					if (room.power < 1) return;
					if (isFilling) sound.fizz(0.07, 0.6);
					else sound.gurgle();
				}
			}
			spout.run(isFilling && isChanging, level());
			untilSteam -= dt;
			if (isFilling && untilSteam <= 0 && !room.tweens.reducedMotion && isChanging) {
				untilSteam = 0.35;
				const from = vec(x + randomBetween(-1.6, 1.6), level() + 0.1, z + randomBetween(-0.6, 0.6));
				steam.puff(from, { direction: vec(0, 0.7, 0), amount: 2, size: 1.1, rise: 0.5 });
			}
			if (!fill && !isChanging) return;
			for (const item of room.items) {
				if (item.isGuided || !isInside(item.position)) continue;
				if (isChanging) item.body.wakeUp();
				if (!item.body.isSleeping()) float(item, level(), dt);
			}
		},
		api: {
			isRunning: () => isFilling && fill < 1,
			isOpen: () => isFilling,
			fill: () => fill,
			holds: (item) => !item.isGuided && isInside(item.position),
		},
	};
});

/** Pushes it up from above its middle, so that it ends up standing in the water. */
const float = ({ body, position, rotation, height }: Item, level: number, dt: number) => {
	const push = clamp(1 + (level - body.worldCom().y) * 2.4, 0, 2);
	if (!push) return;
	const mass = body.mass();
	const { x, y, z } = body.linvel();
	const drag = mass * Math.min(1, 2.6 * dt);
	const top = UP.clone().applyQuaternion(rotation).multiplyScalar(height * 0.6).add(position);
	body.applyImpulseAtPoint({ x: 0, y: mass * GRAVITY * push * dt, z: 0 }, top, true);
	body.applyImpulse({ x: -x * drag * 0.5, y: -y * drag, z: -z * drag * 0.5 }, true);
};

const roundedRectangle = <T extends Path>(path: T, width: number, height: number, radius: number): T => {
	const [x, y] = [width / 2, height / 2];
	path.moveTo(-x + radius, -y).lineTo(x - radius, -y).absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
	path.lineTo(x, y - radius).absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
	path.lineTo(-x + radius, y).absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
	path.lineTo(-x, -y + radius).absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
	return path;
};

const buildTap = (room: LiveRoom, { x, y, z }: Vector3, brass: MeshPhysicalMaterial) => {
	const { materials } = room;
	const bend = 0.36;
	const mouth = { y: y + 0.42, z: z + bend * 2 };
	const parts = [
		room.decor(materials.cylinder(0.07, 0.09, 0.5, 16), brass, [x, y + 0.25, z]),
		room.decor(new TorusGeometry(bend, 0.07, 12, 24, Math.PI), brass, [x, y + 0.5, z + bend], { rotation: [0, Math.PI / 2, 0] }),
		...[-1, 1].map((side) => room.decor(materials.box(0.3, 0.1, 0.1, 0.04), brass, [x + side * 0.24, y + 0.2, z])),
	];
	const stream = room.decor(
		new CylinderGeometry(0.06, 0.08, 1, 12),
		new MeshPhysicalMaterial({ color: 0xcfeaf2, transparent: true, opacity: 0.5, roughness: 0.1 }),
		[x, mouth.y, mouth.z], { castShadow: false, moves: true }
	);
	stream.visible = false;
	return {
		parts,
		run: (isRunning: boolean, level: number) => {
			stream.visible = isRunning;
			if (!isRunning) return;
			stream.scale.set(1 + Math.sin(room.time * 31) * 0.08, mouth.y - level, 1);
			stream.position.y = (mouth.y + level) / 2;
		},
	};
};

/** Mounds of bubbles that grow with the water. */
const buildFoam = (room: LiveRoom, inside: { length: number; depth: number }) => {
	const { materials } = room;
	const mesh = new InstancedMesh(
		materials.keep(new SphereGeometry(1, 12, 9)), materials.plastic(0xf2f6f4, { roughness: 0.25 }), BUBBLES
	);
	mesh.frustumCulled = false;
	mesh.receiveShadow = true;
	room.group.add(mesh);
	materials.keep({ dispose: () => mesh.dispose() });
	// Gathered at both ends, to leave open water in the middle
	const bubbles = Array.from({ length: BUBBLES }, (_, i) => ({
		x: (i % 2 ? 1 : -1) * randomBetween(0.24, 0.45) * inside.length,
		z: randomBetween(-0.4, 0.4) * inside.depth,
		size: randomBetween(0.09, 0.25),
	}));
	const pose = new Object3D();
	return {
		show: (middle: Vector3, fill: number) => {
			mesh.visible = fill > 0.05;
			bubbles.forEach((bubble, i) => {
				pose.position.set(middle.x + bubble.x, middle.y + bubble.size * 0.2, middle.z + bubble.z);
				pose.scale.setScalar(Math.max(0.001, bubble.size * fill));
				pose.updateMatrix();
				mesh.setMatrixAt(i, pose.matrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
		},
	};
};
