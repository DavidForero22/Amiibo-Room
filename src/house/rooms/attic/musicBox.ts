import { ConeGeometry, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { approach } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { createMusicPlayer } from "../../objects/musicPlayer";

const OPEN = -1.9;
const TABLE = 0.95;

/** Music box with a dancer, on its own little table. Tap it to open it, and again to close it. */
export const musicBox = defineObject<{ wood: number; legs: number; lining: number; dress: number }>((room, { x, y: floor, z }, { wood, legs, lining, dress }) => {
	const { materials, sound } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const cream = materials.matte(0xe6d3ab);
	const y = floor + TABLE;
	const table = materials.matte(legs, { roughness: 0.55 });
	room.solid(materials.cylinder(0.55, 0.55, 0.08, 28), table, [x, y - 0.04, z], { round: true });
	room.solid(materials.cylinder(0.07, 0.1, TABLE - 0.1, 12), table, [x, floor + TABLE / 2, z], { round: true });
	room.decor(materials.cylinder(0.3, 0.36, 0.08, 24), table, [x, floor + 0.04, z]);
	const base = room.block([0.74, 0.3, 0.52], timber, [x, y + 0.15, z], { corner: 0.02 });
	room.decor(materials.box(0.64, 0.02, 0.42, 0.005), materials.matte(lining), [x, y + 0.305, z], { castShadow: false });

	const lid = groupAt(room, x, y + 0.3, z - 0.26);
	const cover = room.decor(materials.box(0.74, 0.08, 0.52, 0.02), timber, [0, 0.05, 0.26], { parent: lid });

	const dancer = groupAt(room, x, y + 0.3, z);
	const part = { parent: dancer };
	const pink = materials.matte(dress);
	room.decor(materials.cylinder(0.015, 0.015, 0.16, 6), cream, [0, 0.08, 0], part);
	room.decor(new ConeGeometry(0.15, 0.12, 16), pink, [0, 0.2, 0], part);
	room.decor(materials.cylinder(0.035, 0.03, 0.14, 8), pink, [0, 0.3, 0], part);
	room.decor(new SphereGeometry(0.05, 10, 8), cream, [0, 0.42, 0], part);
	for (const side of [-1, 1]) {
		room.decor(materials.cylinder(0.012, 0.012, 0.24, 5), cream, [side * 0.06, 0.45, 0], { ...part, rotation: [0, 0, side * -0.45] });
	}

	const player = createMusicPlayer(room);
	return {
		label: "house.attic.objects.musicBox",
		touch: [base, cover],
		onTap: () => {
			sound.tick();
			if (player.isOn) player.stop();
			else {
				player.start("lullaby");
				room.achieve("ballerina");
			}
		},
		onFrame: (dt) => {
			const isOpen = player.isOn;
			lid.rotation.x = approach(lid.rotation.x, isOpen ? OPEN : 0, 7, dt);
			const height = approach(dancer.scale.y, isOpen ? 1 : 0.01, 7, dt);
			dancer.scale.set(1, height, 1);
			dancer.visible = height > 0.03;
			if (isOpen) dancer.rotation.y += dt * 1.9;
		},
	};
});
