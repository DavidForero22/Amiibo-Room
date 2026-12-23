import { Group } from "three";
import type { ObjectDefinition } from "../../engine/defineObject";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { easeOutBack, lerp, randomBetween, vec } from "../../engine/math";
import { cartridge } from "../../objects/cartridge";
import { cushion } from "../../objects/cushion";
import { duck } from "../../objects/duck";
import { sodaCan } from "../../objects/sodaCan";
import { createSteam } from "../../objects/steam";

const SIZE = { width: 2.2, height: 1, depth: 1.25 };
const OPEN = -1.15;
/** Things out of the trunk at once. The oldest ones go back in. */
const MAX_OUT = 6;

interface TrunkOptions {
	color: number;
	wood: number;
	brass: number;
}

/** Old trunk full of things from the other rooms. Tap it and something jumps out. */
export const trunk = defineObject<TrunkOptions>((room, at, { color, wood, brass }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, height, depth } = SIZE;
	const leather = materials.matte(color, { roughness: 0.55 });
	const timber = materials.matte(wood, { roughness: 0.55 });
	const metal = materials.matte(brass, { roughness: 0.55 });
	const box = room.block([width, height, depth], leather, [x, y + height / 2, z], { corner: 0.02 });
	room.decor(materials.box(width - 0.16, 0.02, depth - 0.16, 0.005), materials.matte(0x120c0a), [x, y + height + 0.005, z], { castShadow: false });
	for (const side of [-0.36, 0.36]) {
		room.decor(materials.box(0.14, height + 0.02, depth + 0.04, 0.02), timber, [x + side * width, y + height / 2, z]);
	}
	room.decor(materials.box(0.3, 0.3, 0.06, 0.02), metal, [x, y + height - 0.18, z + depth / 2 + 0.02]);

	const lid = new Group();
	lid.position.set(x, y + height, z - depth / 2);
	room.group.add(lid);
	const part = { parent: lid };
	const cover = [
		room.decor(materials.box(width + 0.04, 0.24, depth + 0.04, 0.02), leather, [0, 0.13, depth / 2], part),
		room.decor(materials.box(width - 0.1, 0.12, depth - 0.24, 0.02), leather, [0, 0.29, depth / 2], part),
	];
	for (const side of [-0.36, 0.36]) {
		room.decor(materials.box(0.14, 0.26, depth + 0.08, 0.02), timber, [side * width, 0.14, depth / 2], part);
	}

	/** Builds one of those objects right now, instead of when entering the room. */
	const make = <Options>(definition: ObjectDefinition<Options>, options: Options) => (): Item => {
		definition.build(room, vec(x, y + height + 0.3, z), options);
		return room.items[room.items.length - 1];
	};
	const contents = [
		make(duck, { color: 0xe8a03a, beak: 0xc9573f }),
		make(cartridge, { shell: 0x8f8f8a, sticker: 0xc8452c }),
		make(cushion, { color: 0x1f7a70 }),
		make(sodaCan, { color: 0xd9382a }),
		make(cartridge, { shell: 0xd8a13a, sticker: 0x222222 }),
		make(duck, { color: 0x5fa898, beak: 0xe8a03a }),
	];
	const out: Item[] = [];
	const dust = createSteam(room, 0.12);
	let next = 0;
	let isBusy = false;
	const turn = (goal: number, seconds: number, ease?: typeof easeOutBack) => {
		const from = lid.rotation.x;
		return tweens.run(seconds, (t) => (lid.rotation.x = lerp(from, goal, t)), ease);
	};
	return {
		label: "house.attic.objects.trunk",
		touch: [box, ...cover],
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			sound.creak();
			await turn(OPEN, 0.45, easeOutBack);
			room.achieve("whatsInside");
			dust.puff(vec(x, y + height + 0.3, z + 0.3), { direction: vec(0, 0.8, 0.4), amount: 7, size: 0.8, rise: 0.1 });
			for (let i = 0; i < 2; i++) {
				if (out.length >= MAX_OUT) {
					const old = out.shift()!;
					// Not out of someone's hand
					if (old.isHeld) out.push(old);
					else room.remove(old);
				}
				const item = contents[next++ % contents.length]();
				item.launch(
					vec(randomBetween(-2.6, 2.6), randomBetween(6, 7.5), randomBetween(3, 5)),
					vec(randomBetween(-5, 5), randomBetween(-4, 4), randomBetween(-5, 5))
				);
				out.push(item);
				if (out.length >= MAX_OUT) room.achieve("hoarder");
				sound.pop();
				await tweens.wait(0.28);
			}
			await tweens.wait(0.5);
			await turn(0, 0.3);
			sound.knock("wood", 7, "wood");
			isBusy = false;
		},
	};
});
