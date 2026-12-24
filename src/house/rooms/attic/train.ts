import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { createSteam } from "../../objects/steam";
import type { Item } from "../../engine/Item";

const LAPS = 2;
const SPEED = 3.4;
/** From the middle of one wagon to the next. */
const LINK = 0.92;
/** Half of a wagon, seen from above. */
const HALF = { length: 0.38, width: 0.2 };
/** Slower than this it only pushes. */
const RUNS_OVER_AT = 1.2;
/** Seconds before the same thing can be run over again. */
const RECOVERY = 0.7;

interface TrainOptions {
	/** The track: half of its straight part and the radius of its ends. */
	straight: number;
	radius: number;
	engine: number;
	wagons: readonly number[];
	rail: number;
	sleeper: number;
}

/** Toy train on an oval track on the floor. Tap it and it goes round twice, running over what it finds. */
export const train = defineObject<TrainOptions>((room, { x, y, z }, { straight, radius, engine, wagons, rail, sleeper }) => {
	const { materials, sound } = room;
	const lap = straight * 4 + Math.PI * 2 * radius;

	/** Where the track is after some way, and which way it goes. */
	const along = (way: number) => {
		const at = ((way % lap) + lap) % lap;
		const side = straight * 2;
		const bend = Math.PI * radius;
		if (at < side) return { x: x - straight + at, z: z + radius, turn: 0 };
		if (at < side + bend) {
			const angle = (at - side) / radius;
			return { x: x + straight + Math.sin(angle) * radius, z: z + Math.cos(angle) * radius, turn: angle };
		}
		if (at < side * 2 + bend) return { x: x + straight - (at - side - bend), z: z - radius, turn: Math.PI };
		const angle = (at - side * 2 - bend) / radius;
		return { x: x - straight - Math.sin(angle) * radius, z: z - Math.cos(angle) * radius, turn: Math.PI + angle };
	};

	const iron = materials.matte(rail, { roughness: 0.55 });
	const wood = materials.matte(sleeper, { roughness: 0.55 });
	const flat = { castShadow: false };
	for (const gauge of [-0.13, 0.13]) {
		for (const side of [-1, 1]) {
			room.decor(materials.box(straight * 2, 0.04, 0.035, 0.005), iron, [x, y + 0.045, z + side * (radius + gauge)], flat);
			room.decor(new TorusGeometry(radius + gauge, 0.02, 5, 20, Math.PI), iron, [x + side * straight, y + 0.045, z], {
				...flat, rotation: [Math.PI / 2, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2],
			});
		}
	}
	const count = Math.round(lap / 0.42);
	for (let i = 0; i < count; i++) {
		const spot = along((i / count) * lap);
		room.decor(materials.box(0.1, 0.025, 0.42, 0.005), wood, [spot.x, y + 0.013, spot.z], { ...flat, rotation: [0, spot.turn, 0] });
	}

	const dark = materials.plastic(0x23201f);
	const brass = materials.plastic(0xd9a441);
	const cars = [engine, ...wagons].map((color, i) => {
		const car = groupAt(room, x, y + 0.06, z);
		const part = { parent: car };
		const paint = materials.plastic(color);
		room.decor(materials.box(0.76, 0.08, 0.34, 0.02), dark, [0, 0.14, 0], part);
		for (const across of [-0.22, 0.22]) {
			room.decor(materials.cylinder(0.1, 0.1, 0.36, 14), dark, [across, 0.1, 0], { ...part, rotation: [Math.PI / 2, 0, 0] });
		}
		if (i) room.decor(materials.box(0.7, 0.3, 0.38, 0.02), paint, [0, 0.33, 0], part);
		else {
			room.decor(materials.cylinder(0.16, 0.16, 0.46, 18), paint, [0.14, 0.34, 0], { ...part, rotation: [0, 0, Math.PI / 2] });
			room.decor(materials.box(0.3, 0.48, 0.38, 0.02), paint, [-0.22, 0.42, 0], part);
			room.decor(materials.box(0.38, 0.05, 0.46, 0.02), dark, [-0.22, 0.68, 0], part);
			room.decor(materials.cylinder(0.075, 0.05, 0.2, 14), brass, [0.26, 0.56, 0], part);
			room.decor(materials.cylinder(0.05, 0.05, 0.04, 12), brass, [0.38, 0.36, 0], { ...part, rotation: [0, 0, Math.PI / 2] });
		}
		return car;
	});

	const steam = createSteam(room);
	/** How far the engine has gone, and how far it still has to go. */
	let way = lap * 0.12;
	let left = 0;
	let puffAt = 0;
	/** Figures somebody left inside the track, there since the last lap started. */
	let circled: Item[] = [];
	const isCircled = ({ isResting, wasCarried, position }: Item) =>
		isResting && wasCarried && Math.hypot(position.x - Math.min(Math.max(position.x, x - straight), x + straight), position.z - z) < radius - 0.2;
	const pushers = cars.map((car, i) => {
		const shapes = [ColliderDesc.cuboid(HALF.length, 0.23, HALF.width).setTranslation(0, 0.25, 0)];
		if (!i) shapes.push(ColliderDesc.cuboid(0.18, 0.12, 0.22).setTranslation(-0.22, 0.58, 0));
		return room.pusher(shapes, car.position);
	});
	const hitAt = new WeakMap<Item, number>();
	/** Throws what the engine runs into up and out of the track. */
	const runOver = (speed: number) => {
		const touched = pushers[0].touched();
		if (speed < RUNS_OVER_AT) return;
		const [front] = cars;
		const ahead = vec(1, 0, 0).applyQuaternion(front.quaternion);
		const aside = vec(0, 0, 1).applyQuaternion(front.quaternion);
		for (const item of touched) {
			const from = item.position.clone().sub(front.position);
			const along = from.dot(ahead);
			const across = from.dot(aside);
			// Neither what rides on it nor what only brushes its side
			const isHit = along > HALF.length * 0.6 && item.position.y - item.below < y + 0.4;
			if (!isHit || item.isGuided || room.time - (hitAt.get(item) ?? -Infinity) < RECOVERY) continue;
			hitAt.set(item, room.time);
			if (item.figure && item.wasCarried && item.isUpright) room.achieve("levelCrossing");
			const side = Math.abs(across) > 0.05 ? Math.sign(across) : Math.random() < 0.5 ? -1 : 1;
			const velocity = ahead.clone().multiplyScalar(speed * randomBetween(0.9, 1.3)).addScaledVector(aside, side * randomBetween(1.6, 2.6));
			velocity.y = speed * randomBetween(1.5, 1.9);
			const spin = aside.clone().multiplyScalar(-randomBetween(5, 8)).addScaledVector(ahead, side * randomBetween(2, 4));
			item.launch(velocity, spin);
			item.dodgePushers(0.5);
		}
	};
	const pose = () => {
		cars.forEach((car, i) => {
			const spot = along(way - i * LINK);
			car.position.set(spot.x, y + 0.06, spot.z);
			car.rotation.y = spot.turn;
			pushers[i].moveTo(car.position, spot.turn);
		});
	};
	pose();
	return {
		label: "house.attic.objects.train",
		touch: cars,
		onTap: () => {
			sound.whistle(0.7);
			// Another tap while it runs only blows the whistle
			if (left > 0) return;
			left = lap * LAPS;
			circled = room.figures.filter(isCircled);
		},
		onFrame: (dt) => {
			if (left <= 0) return;
			const gone = lap * LAPS - left;
			const step = Math.min(left, SPEED * dt * Math.min(1, 0.15 + gone * 0.7, 0.15 + left * 0.7));
			way += step;
			left -= step;
			if (left < 0.001) left = 0;
			pose();
			room.moveShadows();
			if (dt > 0) runOver(step / dt);
			if (Math.floor((lap * LAPS - left) / lap) > Math.floor(gone / lap)) {
				if (circled.filter((figure) => !figure.isRemoved && isCircled(figure)).length >= 3) room.achieve("stationMaster");
				circled = room.figures.filter(isCircled);
			}
			if (room.time < puffAt) return;
			puffAt = room.time + 0.24;
			sound.knock("wood", 1, "metal");
			steam.puff(cars[0].localToWorld(vec(0.26, 0.75, 0)), { direction: vec(0, 0.6, 0), amount: 1, size: 0.32, rise: 0.4 });
		},
	};
});
