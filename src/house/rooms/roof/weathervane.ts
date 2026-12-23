import { ConeGeometry, ExtrudeGeometry, Shape } from "three";
import { defineObject } from "../../engine/defineObject";
import { groupAt } from "../../objects/leaves";

/** Half a rooster is hard to tell from half a hen, so it is whole. */
const ROOSTER = [
	[-0.2, 0], [0.14, 0], [0.3, 0.2], [0.34, 0.44], [0.46, 0.5], [0.36, 0.58], [0.34, 0.7], [0.24, 0.66], [0.17, 0.72], [0.14, 0.6],
	[0.1, 0.4], [-0.12, 0.34], [-0.28, 0.58], [-0.46, 0.62], [-0.56, 0.46], [-0.5, 0.26], [-0.4, 0.12],
] as const;

/** Iron rooster that follows the wind. Tap it and it spins. */
export const weathervane = defineObject<{ iron: number; gold: number }>((room, { x, y, z }, { iron, gold }) => {
	const { materials, sound, tweens } = room;
	const dark = materials.matte(iron, { roughness: 0.55 });
	const brass = materials.matte(gold, { roughness: 0.55 });
	room.decor(materials.cylinder(0.035, 0.05, 1.1, 10), dark, [x, y + 0.55, z]);
	const arrow = groupAt(room, x, y + 1.1, z);
	const part = { parent: arrow };
	const shape = new Shape();
	ROOSTER.forEach(([across, up], i) => (i ? shape.lineTo(across, up) : shape.moveTo(across, up)));
	const pieces = [
		room.decor(new ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }).scale(1.3, 1.3, 1).translate(0, 0.06, -0.025), brass, [0, 0, 0], part),
		room.decor(materials.box(1.5, 0.05, 0.05, 0.01), dark, [0, 0.03, 0], part),
		room.decor(new ConeGeometry(0.11, 0.24, 4).rotateZ(-Math.PI / 2), dark, [0.84, 0.03, 0], part),
	];
	let speed = 0;
	return {
		label: "house.roof.objects.weathervane",
		touch: pieces,
		onTap: () => {
			speed = Math.min(18, speed + 11);
			sound.creak();
			sound.whoosh(9);
		},
		onFrame: (dt) => {
			if (speed > 0.3) {
				arrow.rotation.y += speed * dt;
				speed *= Math.exp(-0.8 * dt);
			} else if (!tweens.reducedMotion) arrow.rotation.y += Math.sin(room.time * 0.6) * 0.12 * dt;
		},
	};
});
