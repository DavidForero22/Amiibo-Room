import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group } from "three";
import { placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { easeInOutSoft, lerp } from "../../engine/math";

const SEAT = 0.98;
const CISTERN = { width: 1.35, height: 1.05, depth: 0.55, bottom: 1.15 };

interface ToiletOptions {
	porcelain: number;
	lid: number;
	metal: number;
}

/** Tap it to flush. The cistern has room for one brave figure. `at` is on the wall. */
export const toilet = defineObject<ToiletOptions>((room, at, { porcelain, lid, metal }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const white = materials.plastic(porcelain, { roughness: 0.2 });
	const wood = materials.matte(lid, { roughness: 0.45 });

	const top = y + CISTERN.bottom + CISTERN.height;
	const tank = room.block([CISTERN.width, CISTERN.height, CISTERN.depth], white, [x, top - CISTERN.height / 2, z + CISTERN.depth / 2], { corner: 0.1 });
	room.block([CISTERN.width + 0.1, 0.1, CISTERN.depth + 0.2], white, [x, top, z + CISTERN.depth / 2 + 0.1], { surface: "floor", corner: 0.04 });
	const cistern = room.surfaces.at(-1)!;
	room.slotRow([x - 0.25, top + 0.06, z + 0.42], [x - 0.25, top + 0.06, z + 0.42], 1);
	const button = room.decor(materials.cylinder(0.11, 0.11, 0.1, 18), materials.plastic(metal, { metalness: 0.7 }), [x + 0.48, top + 0.07, z + 0.4], { moves: true });

	const foot = room.decor(materials.cylinder(0.42, 0.5, SEAT - 0.3, 28), white, [x, y + (SEAT - 0.3) / 2, z + 1.05]);
	const bowl = room.decor(materials.cylinder(0.66, 0.44, 0.36, 32), white, [x, y + SEAT - 0.22, z + 1.15]);
	room.collider(ColliderDesc.cylinder(SEAT / 2, 0.62), [x, y + SEAT / 2, z + 1.15]);
	room.surfaces.push({ y: y + SEAT + 0.05, left: x - 0.6, right: x + 0.6, back: z + 0.55, front: z + 1.75, material: "wood", radius: 0.6 });
	const seat = room.surfaces.at(-1)!;

	const hinge = new Group();
	hinge.position.set(x, y + SEAT, z + 0.58);
	room.group.add(hinge);
	const cover = room.decor(materials.cylinder(0.66, 0.68, 0.09, 32), wood, [0, 0, 0.58], { parent: hinge });

	let isFlushing = false;
	const flush = async () => {
		isFlushing = true;
		if (placedByHand(room.figuresOn(cistern)).length) room.achieve("brave");
		if (room.itemsOf("paper").some((roll) => roll.isOn(seat))) room.achieve("paperAtHand");
		sound.clunk();
		const rest = button.position.y;
		await tweens.run(0.12, (t) => (button.position.y = rest - 0.05 * t));
		void tweens.run(0.3, (t) => (button.position.y = rest - 0.05 * (1 - t)));
		for (let i = 0; i < 4; i++) room.after(i * 0.35, () => (i < 3 ? sound.fizz(0.12, 0.7) : sound.gurgle()));
		// The water makes the lid tremble, and it ends with a slap
		await tweens.run(1.5, (t) => (hinge.rotation.x = -Math.abs(Math.sin(t * Math.PI * 9)) * 0.16 * Math.sin(t * Math.PI)));
		await tweens.run(0.25, (t) => (hinge.rotation.x = lerp(0, -0.5, t)), easeInOutSoft);
		await tweens.run(0.14, (t) => (hinge.rotation.x = lerp(-0.5, 0, t ** 2)));
		sound.knock("wood", 9, "wood");
		isFlushing = false;
	};
	return {
		label: "house.bathroom.objects.toilet",
		touch: [tank, button, bowl, foot, cover],
		onTap: () => {
			if (!isFlushing) void flush();
		},
	};
});
