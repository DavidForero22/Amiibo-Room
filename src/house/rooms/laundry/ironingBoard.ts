import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { ExtrudeGeometry, Group, Shape, TorusGeometry } from "three";
import { placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import { createSteam } from "../../objects/steam";

const SIZE = { width: 3.7, depth: 1.05, height: 1.45 };

/** How far its steam goes. */
const REACH = 2.4;

interface IroningBoardOptions {
	cover: number;
	legs: number;
	iron: number;
}

/** Ironing board with room for two and an iron. Tap the iron for a blast of steam. */
export const ironingBoard = defineObject<IroningBoardOptions>((room, at, { cover, legs, iron }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, depth, height } = SIZE;
	const [end, half] = [width / 2, depth / 2];

	const outline = new Shape().moveTo(end, -half).lineTo(end, half).lineTo(-end + 1.1, half);
	outline.quadraticCurveTo(-end, half * 0.8, -end, 0).quadraticCurveTo(-end, -half * 0.8, -end + 1.1, -half);
	room.decor(
		new ExtrudeGeometry(outline, { depth: 0.08, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }),
		materials.matte(cover, { roughness: 1 }), [x, y + height - 0.11, z], { rotation: [-Math.PI / 2, 0, 0] }
	);
	room.collider(ColliderDesc.cuboid(end, 0.07, half), [x, y + height - 0.07, z]);
	room.surfaces.push({ y: y + height, left: x - end + 0.35, right: x + end, back: z - half, front: z + half, material: "soft" });
	const top = room.surfaces.at(-1)!;
	room.slotRow([x - 0.95, y + height + 0.01, z], [x + 0.2, y + height + 0.01, z], 2);
	const steel = materials.plastic(legs);
	const lean = Math.atan2(2.2, height - 0.1);
	for (const side of [-1, 1]) {
		room.decor(materials.cylinder(0.035, 0.035, Math.hypot(2.2, height - 0.1), 10), steel, [x + 0.2, y + (height - 0.1) / 2, z + side * 0.3], {
			rotation: [0, 0, side * lean],
		});
	}

	const tool = new Group();
	tool.position.set(x + end - 0.55, y + height, z);
	room.group.add(tool);
	const part = { parent: tool };
	const sole = (long: number, wide: number) => {
		const shape = new Shape().moveTo(long / 2, -wide / 2).lineTo(long / 2, wide / 2).lineTo(0, wide / 2);
		return shape.quadraticCurveTo(-long * 0.4, wide * 0.4, -long / 2, 0).quadraticCurveTo(-long * 0.4, -wide * 0.4, 0, -wide / 2);
	};
	const flat = { ...part, rotation: [-Math.PI / 2, 0, 0] as const };
	room.decor(new ExtrudeGeometry(sole(0.8, 0.44), { depth: 0.05, bevelEnabled: false }), materials.plastic(0xb8bcc0), [0, 0, 0], flat);
	const body = room.decor(
		new ExtrudeGeometry(sole(0.68, 0.34), { depth: 0.2, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }),
		materials.plastic(iron), [0.02, 0.08, 0], flat
	);
	const handle = room.decor(new TorusGeometry(0.2, 0.045, 10, 20, Math.PI), materials.plastic(0x1d2126), [0.06, 0.3, 0], part);
	room.collider(ColliderDesc.cuboid(0.4, 0.22, 0.2), [tool.position.x, y + height + 0.22, z]);

	const steam = createSteam(room);
	return {
		label: "house.laundry.objects.iron",
		touch: [body, handle],
		onTap: () => {
			sound.fizz(0.16, 0.9);
			if (placedByHand(room.figuresOn(top)).some(({ position }) => tool.position.x - position.x < REACH)) room.achieve("perfectPressing");
			steam.puff(vec(tool.position.x - 0.3, y + height + 0.1, z + 0.1), { direction: vec(-0.8, 0.9, 0.3), amount: 9, size: 0.6 });
			void tweens.run(0.5, (t) => (tool.position.y = y + height + Math.sin(t * Math.PI) * 0.18));
		},
	};
});
