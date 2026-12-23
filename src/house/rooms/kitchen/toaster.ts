import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Mesh } from "three";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { randomBetween, vec } from "../../engine/math";
import { createSteam } from "../../objects/steam";
import type { Appliance } from "./appliance";

const SIZE = { width: 1.2, height: 0.78, depth: 0.66 };
const TOASTING = 1.3;
/** Slices that can be lying around; the oldest makes way for a new one. */
const MAX_TOASTS = 3;

/** Let a figure go over it and it comes out flying. Empty, it makes toast. */
export const toaster = defineObject<{ color: number }, Appliance>((room, at, { color }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, height, depth } = SIZE;
	const top = y + height;
	const shell = room.block([width, height, depth], materials.plastic(color), [x, y + height / 2, z], {
		corner: 0.16,
	});
	const heat = materials.glow(0xff5a1f, 3);
	for (const side of [-0.14, 0.14]) {
		room.decor(materials.box(width - 0.36, 0.03, 0.13, 0.01), heat, [x, top, z + side], { castShadow: false });
	}
	room.decor(materials.box(width - 0.1, 0.1, depth + 0.02, 0.03), materials.matte(0x241c1a), [x, y + 0.06, z]);
	const lever = room.decor(materials.box(0.12, 0.09, 0.2, 0.03), materials.plastic(0x241c1a), [x + width / 2 + 0.05, top - 0.2, z], {
		moves: true,
	});
	const hot = room.switchable({ glows: [heat], on: false });
	const steam = createSteam(room);
	const slot = vec(x, top - 0.5, z);

	let isBusy = false;
	const toasts: Item[] = [];

	const toast = async () => {
		const raised = lever.position.y;
		sound.clunk();
		await tweens.run(0.15, (t) => (lever.position.y = raised - t * 0.32));
		hot.on = true;
		sound.fizz(0.05, TOASTING);
		await tweens.wait(TOASTING);
		hot.on = false;
		sound.pop();
		steam.puff(vec(x, top, z), { direction: vec(0, 1, 0), amount: 6, size: 0.45 });
		await tweens.run(0.06, (t) => (lever.position.y = raised - (1 - t) * 0.32));
	};
	const flyingOut = () => vec(randomBetween(0.6, 3.4), randomBetween(11, 12.5), randomBetween(3.4, 5));
	const spinning = () => vec(randomBetween(-7, 7), randomBetween(-4, 4), randomBetween(-7, 7));

	const launchFigure = async (figure: Item) => {
		isBusy = true;
		await figure.flyTo(vec(x, top + 0.35, z), 0, { duration: 0.2, arc: 0.1 });
		const upright = figure.rotation.clone();
		const isIn = await figure.guideAlong(0.2, (t) => figure.put(vec(x, top + 0.35, z).lerp(slot, t), upright));
		if (isIn) {
			const rattling = figure.guideAlong(TOASTING + 0.15, () =>
				figure.put(slot.clone().add(vec(randomBetween(-0.01, 0.01), 0, 0)), upright)
			);
			room.achieve("surpriseBreakfast");
			await toast();
			if (await rattling) {
				figure.put(vec(x, top + 0.1, z), upright);
				figure.launch(flyingOut(), spinning(), "toaster");
			}
		}
		isBusy = false;
	};
	const launchToast = async () => {
		isBusy = true;
		await toast();
		if (toasts.length >= MAX_TOASTS) room.remove(toasts.shift()!);
		const slice = new Mesh(materials.box(0.52, 0.55, 0.12, 0.05), materials.matte(0xc98a45, { roughness: 1 }));
		const item = room.loose(
			slice, [ColliderDesc.cuboid(0.26, 0.27, 0.06).setDensity(0.5).setFriction(0.8)],
			vec(x, top + 0.2, z), { kind: "toast", radius: 0.3, height: 0.12, material: "soft" }
		);
		item.launch(flyingOut(), spinning());
		toasts.push(item);
		room.achieve("rainOfBread");
		isBusy = false;
	};

	return {
		label: "house.kitchen.objects.toaster",
		touch: [shell],
		onTap: () => {
			if (!isBusy) void launchToast();
		},
		dropPoint: vec(x, top + 0.35, z),
		onFigureDropped: (figure) => {
			if (isBusy) return false;
			void launchFigure(figure);
			return true;
		},
		api: { isBusy: () => isBusy },
	};
});
