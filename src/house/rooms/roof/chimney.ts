import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";
import { createSteam } from "../../objects/steam";

const SIZE = { width: 1.3, height: 3, depth: 1 };

/** The chimney of the living room. It always smokes a little; tap it and it coughs. */
export const chimney = defineObject<{ brick: number; cap: number }>((room, { x, y, z }, { brick, cap }) => {
	const { materials, sound } = room;
	const { width, height, depth } = SIZE;
	const clay = materials.matte(brick);
	const stone = materials.matte(cap);
	const body = room.block([width, height, depth], clay, [x, y + height / 2, z], { corner: 0.02 });
	// A few bricks that stand out are enough to tell what it is made of
	for (let row = 0; row < 9; row++) {
		for (let column = 0; column < 3; column++) {
			if ((row + column) % 2) continue;
			room.decor(materials.box(0.36, 0.22, 0.05, 0.01), clay, [x + (column - 1) * 0.41 + (row % 2 ? 0.08 : 0), y + 0.3 + row * 0.31, z + depth / 2 + 0.01]);
		}
	}
	room.block([width + 0.2, 0.16, depth + 0.2], stone, [x, y + height + 0.08, z], { corner: 0.02 });
	const pots = [-0.3, 0.3].map((side) => room.decor(materials.cylinder(0.17, 0.22, 0.5, 18), clay, [x + side, y + height + 0.4, z]));

	const smoke = createSteam(room, 0.2);
	const mouth = (side: number) => vec(x + side * 0.3, y + height + 0.75, z);
	let puffAt = 0;
	return {
		label: "house.roof.objects.chimney",
		touch: [body, ...pots],
		onTap: () => {
			sound.boom();
			for (const side of [-1, 1]) smoke.puff(mouth(side), { direction: vec(0.2, 2.2, 0), amount: 12, size: 1.2, rise: 0.8 });
			room.camera.shake(0.12);
		},
		onFrame: () => {
			if (room.time < puffAt) return;
			puffAt = room.time + randomBetween(0.6, 1.1);
			smoke.puff(mouth(Math.random() < 0.5 ? -1 : 1), { direction: vec(0.25, 0.7, 0), amount: 1, size: 0.8, rise: 0.5 });
		},
	};
});
