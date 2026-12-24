import { TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { createSteam } from "../../objects/steam";
import type { Item } from "../../engine/Item";

const LAPS = 2;
const SPEED = 3.4;
/** From the middle of one wagon to the next. */
const LINK = 0.92;

interface TrainOptions {
	/** The track: half of its straight part and the radius of its ends. */
	straight: number;
	radius: number;
	engine: number;
	wagons: readonly number[];
	rail: number;
	sleeper: number;
}

/** Toy train on an oval track on the floor. Tap it and it goes round twice. */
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
	const isInTheWay = (figure: Item) =>
		figure.isResting && figure.wasCarried && figure.isUpright && figure.position.y < y + 0.3 &&
		cars.some((car) => Math.hypot(car.position.x - figure.position.x, car.position.z - figure.position.z) < 0.35);
	const pose = () => {
		cars.forEach((car, i) => {
			const spot = along(way - i * LINK);
			car.position.set(spot.x, y + 0.06, spot.z);
			car.rotation.y = spot.turn;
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
			if (room.figures.some(isInTheWay)) room.achieve("levelCrossing");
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
