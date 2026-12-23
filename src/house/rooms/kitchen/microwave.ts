import { Group, MeshPhysicalMaterial, PointLight, Quaternion } from "three";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { lerp, UP, vec } from "../../engine/math";
import type { Appliance } from "./appliance";

const SIZE = { width: 1.75, height: 1.05, depth: 1.1 };
const WALL = 0.07;
const PANEL = 0.42;
const COOKING = 4;
/** Figures are taller than the oven: inside they look like miniatures of themselves. */
const FIT = 0.55;

/** The figure turns on the plate as if in a shop window, and comes out with a ding. */
export const microwave = defineObject<object, Appliance>((room, at) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, height, depth } = SIZE;
	const shell = materials.plastic(0xd8d2c4);
	const dark = materials.matte(0x201c1b);
	const front = z + depth / 2;
	const base = y + 0.04;
	const cavity = { width: width - PANEL - WALL * 2, x: x - PANEL / 2 };

	const top = room.block([width, WALL, depth], shell, [x, base + height - WALL / 2, z], { surface: "plastic", corner: 0.02 });
	room.block([width, WALL, depth], shell, [x, base + WALL / 2, z], { corner: 0.02 });
	room.block([width, height, WALL], shell, [x, base + height / 2, z - depth / 2 + WALL / 2], { corner: 0.02 });
	room.block([WALL, height, depth], shell, [x - width / 2 + WALL / 2, base + height / 2, z], { corner: 0.02 });
	const panel = room.block([PANEL, height, depth], shell, [x + width / 2 - PANEL / 2, base + height / 2, z], { corner: 0.02 });
	const digits = materials.glow(0x7fffc0, 1.6);
	room.decor(materials.box(0.28, 0.13, 0.02, 0.005), digits, [x + width / 2 - PANEL / 2, base + height - 0.24, front + 0.01], {
		castShadow: false,
	});
	for (let i = 0; i < 6; i++) {
		room.decor(materials.box(0.1, 0.07, 0.03, 0.01), dark, [
			x + width / 2 - PANEL / 2 + (i % 2 ? 0.07 : -0.07), base + 0.55 - Math.floor(i / 2) * 0.13, front + 0.01,
		]);
	}
	room.slotRow([x, base + height + 0.01, z], [x, base + height + 0.01, z], 1);

	const glow = materials.glow(0xffc56a, 0.9);
	room.decor(materials.box(cavity.width, height - WALL * 2, 0.02, 0.005), glow, [cavity.x, base + height / 2, z - depth / 2 + WALL + 0.015], {
		castShadow: false,
	});
	const plate = vec(cavity.x, base + WALL + 0.04, z + 0.05);
	room.decor(materials.cylinder(0.42, 0.42, 0.03), materials.matte(0xb9c8c8, { roughness: 0.35 }), plate.toArray());

	const hinge = new Group();
	hinge.position.set(x - width / 2, base, front);
	room.group.add(hinge);
	const doorWidth = width - PANEL;
	const pane = room.decor(
		materials.box(doorWidth - 0.04, height - 0.04, 0.05, 0.02),
		new MeshPhysicalMaterial({ color: 0x15110f, transparent: true, opacity: 0.45, roughness: 0.1 }),
		[doorWidth / 2, height / 2, 0.03], { parent: hinge, castShadow: false }
	);
	room.decor(materials.box(0.05, height - 0.3, 0.07, 0.02), dark, [doorWidth - 0.09, height / 2, 0.08], { parent: hinge });

	const bulb = new PointLight(0xffc56a, 7, 4, 1.5);
	bulb.position.set(cavity.x, base + height * 0.75, front + 0.3);
	const power = room.switchable({ lights: [bulb], glows: [glow], on: false });

	let isBusy = false;
	const swing = (open: boolean) => {
		const from = hinge.rotation.y;
		return tweens.run(0.3, (t) => (hinge.rotation.y = lerp(from, open ? -1.7 : 0, t)));
	};
	const cook = async () => {
		power.on = true;
		sound.hum(COOKING);
		await tweens.wait(COOKING);
		sound.ding();
		room.achieve("ding");
		power.on = false;
	};
	const heatFigure = async (figure: Item) => {
		isBusy = true;
		const from = figure.position.clone();
		const upright = new Quaternion();
		const [isIn] = await Promise.all([
			figure.guideAlong(0.45, (t) => {
				figure.put(from.clone().lerp(plate, t), upright);
				figure.mesh.scale.setScalar(lerp(1, FIT, t));
			}),
			swing(true),
		]);
		if (isIn) {
			void swing(false);
			room.achieve("spinningPlate");
			const start = room.time;
			let isCooking = true;
			const turning = room.onFrame(() => {
				if (isCooking && figure.isGuided && !figure.isHeld && !figure.isRemoved) {
					figure.put(plate, new Quaternion().setFromAxisAngle(UP, (room.time - start) * 1.8));
				}
			});
			const isStillIn = figure.guideAlong(COOKING, () => {});
			await cook();
			isCooking = false;
			turning();
			if (await isStillIn) {
				await swing(true);
				const spot = room.freeSlot(vec(x - 3, y, z + 0.6)) ?? room.floorSpot();
				void tweens.run(0.3, (t) => figure.isRemoved || figure.mesh.scale.setScalar(lerp(FIT, 1, t)));
				await figure.flyTo(spot, room.facingFrom(spot), { arc: 1.1 });
			}
		}
		figure.mesh.scale.setScalar(1);
		await swing(false);
		isBusy = false;
	};

	return {
		label: "house.kitchen.objects.microwave",
		touch: [pane, panel, top],
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			await cook();
			isBusy = false;
		},
		dropPoint: vec(cavity.x, base, front + 0.7),
		onFigureDropped: (figure) => {
			if (isBusy) return false;
			void heatFigure(figure);
			return true;
		},
		api: { isBusy: () => isBusy },
	};
});
