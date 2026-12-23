import { ColliderDesc } from "@dimforge/rapier3d-compat";
import {
	BackSide, CylinderGeometry, ExtrudeGeometry, Group, MeshPhysicalMaterial, MeshStandardMaterial, Path, Quaternion,
	Shape, TorusGeometry, Vector3,
} from "three";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { lerp, linear, randomBetween, vec } from "../../engine/math";
import type { TextKey } from "../../engine/text";
import { createSteam } from "../../objects/steam";

const SIZE = { width: 1.9, height: 2, depth: 1.6 };
const DRUM = { radius: 0.6, y: 0.95, depth: 1.1 };
/** Scale at which a figure fits in the drum. */
const FIT = 0.55;
const OPEN_ANGLE = 1.9;
/** Turns per second while it tumbles and while it spins dry, and how long each lasts. */
const CYCLE = { slow: 0.55, fast: 2.6, tumbling: 3.2, spinning: 3 };
/** Things closer than this feel the spin dry. */
const REACH = 2.6;

interface DrumMachineOptions {
	kind: "washer" | "dryer";
	color: number;
	trim: number;
	laundry: readonly number[];
	label: TextKey;
}

interface DrumMachineApi {
	/** It is going round with a figure in it. */
	isWashingFigure: () => boolean;
}

/**
 * Washing machine or dryer. Tap it to run it, or let a figure go over its door
 * to give it a ride. The washer shakes whatever is around when it spins.
 */
export const drumMachine = defineObject<DrumMachineOptions, DrumMachineApi>((room, at, { kind, color, trim, laundry, label }) => {
	const { materials, sound, tweens } = room;
	const { width, height, depth } = SIZE;
	const isWasher = kind === "washer";
	const front = at.z + depth / 2;
	const center = vec(at.x, at.y + DRUM.y, front - DRUM.depth / 2);

	// All of it hangs from one group, to shake as a whole
	const whole = new Group();
	whole.position.copy(at);
	room.group.add(whole);
	const part = { parent: whole };
	const enamel = materials.plastic(color, { roughness: 0.3 });
	const metal = materials.plastic(0xa9adb0, { roughness: 0.3 });
	const dark = materials.plastic(0x1d2126, { roughness: 0.3 });
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.08, height, depth, 0.03), enamel, [side * (width / 2 - 0.04), height / 2, 0], part);
	}
	const top = room.decor(materials.box(width, 0.08, depth, 0.03), enamel, [0, height - 0.04, 0], part);
	const face = new Shape().moveTo(-width / 2, 0).lineTo(width / 2, 0).lineTo(width / 2, height).lineTo(-width / 2, height);
	face.holes.push(new Path().absarc(0, DRUM.y, DRUM.radius, 0, Math.PI * 2, true));
	const panel = room.decor(new ExtrudeGeometry(face, { depth: 0.06, bevelEnabled: false, curveSegments: 20 }), enamel, [0, 0, depth / 2 - 0.06], part);
	room.decor(materials.box(width - 0.2, 0.26, 0.04, 0.02), dark, [0, height - 0.24, depth / 2 + 0.01], part);
	room.decor(materials.box(0.42, 0.14, 0.04, 0.02), materials.plastic(trim, { roughness: 0.3 }), [-0.6, height - 0.24, depth / 2 + 0.03], part);
	room.collider(ColliderDesc.cuboid(width / 2, height / 2, depth / 2), [at.x, at.y + height / 2, at.z]);

	const inner = new MeshStandardMaterial({ color: 0x8b9196, metalness: 0.5, roughness: 0.4, side: BackSide });
	room.decor(new CylinderGeometry(DRUM.radius, DRUM.radius, DRUM.depth, 32, 1, true), inner, [0, DRUM.y, depth / 2 - DRUM.depth / 2], {
		...part, rotation: [Math.PI / 2, 0, 0], castShadow: false,
	});
	const glow = materials.glow(isWasher ? 0x7fc4e8 : 0xff9a4a, 0.75);
	room.decor(materials.cylinder(DRUM.radius, DRUM.radius, 0.04, 32), glow, [0, DRUM.y, depth / 2 - DRUM.depth], {
		...part, rotation: [Math.PI / 2, 0, 0], castShadow: false,
	});
	room.decor(materials.cylinder(0.05, 0.05, 0.05, 12), glow, [0.75, height - 0.24, depth / 2 + 0.03], {
		...part, rotation: [Math.PI / 2, 0, 0], castShadow: false,
	});
	const power = room.switchable({ glows: [glow], on: false });

	const drum = new Group();
	drum.position.set(0, DRUM.y, depth / 2 - DRUM.depth / 2);
	whole.add(drum);
	laundry.forEach((cloth, i) => {
		const angle = -Math.PI / 2 + (i - (laundry.length - 1) / 2) * 0.62;
		room.decor(materials.box(0.42, 0.24, 0.6, 0.11), materials.matte(cloth, { roughness: 1 }), [
			Math.cos(angle) * 0.42, Math.sin(angle) * 0.42, i % 2 ? 0.12 : -0.08,
		], { parent: drum, rotation: [0.2 * i, 0.3 * i, angle + Math.PI / 2] });
	});

	const hinge = new Group();
	hinge.position.set(-DRUM.radius - 0.06, DRUM.y, depth / 2 + 0.04);
	whole.add(hinge);
	const door = { parent: hinge, castShadow: false };
	const middle = DRUM.radius + 0.06;
	const ring = room.decor(new TorusGeometry(DRUM.radius, 0.09, 12, 36), metal, [middle, 0, 0], door);
	const pane = room.decor(materials.cylinder(DRUM.radius, DRUM.radius, 0.05, 32), new MeshPhysicalMaterial({
		color: 0x9fc3cf, transparent: true, opacity: 0.22, roughness: 0.08, clearcoat: 1,
	}), [middle, 0, 0], { ...door, rotation: [Math.PI / 2, 0, 0] });
	room.decor(materials.box(0.1, 0.3, 0.1, 0.04), dark, [middle + DRUM.radius, 0, 0.08], door);

	const steam = createSteam(room);
	let isBusy = false;
	let isRidden = false;
	let untilSound = 0;
	const swing = async (open: boolean) => {
		const from = hinge.rotation.y;
		await tweens.run(0.35, (t) => (hinge.rotation.y = lerp(from, open ? -OPEN_ANGLE : 0, t)));
		if (!open) sound.clunk();
	};
	/** `strength` goes up to 1 at the peak of the spin dry. */
	const shake = (strength: number) => {
		if (tweens.reducedMotion) return;
		whole.position.set(at.x + randomBetween(-1, 1) * 0.025 * strength, at.y, at.z + randomBetween(-1, 1) * 0.015 * strength);
		room.camera.shake(0.07 * strength);
		for (const item of room.items) {
			if (item.isGuided || Math.random() > 0.12) continue;
			if (Math.hypot(item.position.x - at.x, item.position.z - at.z) > REACH) continue;
			const push = item.body.mass() * strength;
			item.body.applyImpulse({ x: randomBetween(-0.3, 0.3) * push, y: randomBetween(0.6, 1.5) * push, z: randomBetween(-0.3, 0.3) * push }, true);
		}
	};
	const spin = (turns: number, seconds: number, strengthAt: (t: number) => number) => {
		const from = drum.rotation.z;
		return tweens.run(seconds, (t) => {
			drum.rotation.z = from - turns * Math.PI * 2 * t;
			const strength = strengthAt(t);
			if (strength) shake(strength);
			if (room.time < untilSound) return;
			untilSound = room.time + 0.45;
			sound.hum(0.5);
			if (isWasher) sound.fizz(0.03 + strength * 0.08, 0.5);
			if (strength > 0.4) sound.knock("metal", 3 * strength, "soft");
		}, linear);
	};
	const run = async () => {
		power.on = true;
		await spin(CYCLE.slow * CYCLE.tumbling, CYCLE.tumbling, () => 0);
		if (isWasher) {
			await spin(CYCLE.fast * CYCLE.spinning, CYCLE.spinning, (t) => Math.sin(t * Math.PI));
			whole.position.copy(at);
		} else await spin(CYCLE.slow * CYCLE.spinning, CYCLE.spinning, () => 0);
		power.on = false;
		sound.ding();
	};

	/** Where a figure is in the drum, stuck to its wall as it turns. */
	const ride = () => {
		const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), drum.rotation.z);
		return { spot: vec(0, -DRUM.radius + 0.08, 0.15).applyQuaternion(turn).add(center), turn };
	};
	const washFigure = async (figure: Item) => {
		isBusy = true;
		const from = figure.position.clone();
		const upright = figure.rotation.clone();
		const [isIn] = await Promise.all([
			figure.guideAlong(0.5, (t) => {
				const { spot, turn } = ride();
				figure.put(from.clone().lerp(spot, t), upright.clone().slerp(turn, t));
				figure.mesh.scale.setScalar(lerp(1, FIT, t));
			}),
			swing(true),
		]);
		if (isIn) {
			void swing(false);
			const riding = figure.guideAlong(CYCLE.tumbling + CYCLE.spinning, () => {
				const { spot, turn } = ride();
				figure.put(spot, turn);
			}, linear);
			isRidden = true;
			await run();
			isRidden = false;
			if (isWasher) room.achieve("delicateCycle");
			if (await riding) {
				await swing(true);
				sound.pop();
				steam.puff(center.clone().setZ(front + 0.2), { direction: vec(0, 0.4, 1.2), amount: 8, size: 0.7 });
				void tweens.run(0.3, (t) => figure.isRemoved || figure.mesh.scale.setScalar(lerp(FIT, 1, t)));
				const spot = room.freeSlot(vec(at.x, at.y, front + 3)) ?? room.floorSpot();
				await figure.flyTo(spot, room.facingFrom(spot), { arc: 1.3, duration: 0.7 });
			}
		}
		figure.mesh.scale.setScalar(1);
		await swing(false);
		isBusy = false;
	};

	return {
		label,
		touch: [panel, top, ring, pane],
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			sound.clunk();
			await run();
			if (!isWasher) steam.puff(center.clone().setZ(front + 0.1), { direction: vec(0, 0.5, 0.6), amount: 5, size: 0.6 });
			isBusy = false;
		},
		dropPoint: vec(at.x, at.y + 0.45, front + 0.8),
		onFigureDropped: (figure) => {
			if (isBusy) return false;
			void washFigure(figure);
			return true;
		},
		api: { isWashingFigure: () => isRidden },
	};
});
