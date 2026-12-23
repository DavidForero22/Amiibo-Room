import { Group, MeshStandardMaterial, PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { linear, randomBetween } from "../../engine/math";

interface WaterHeaterOptions {
	tank: number;
	pipe: number;
	needle: number;
}

/** The old boiler. Tap it: the pipes bang and the needle jumps. `at` is on the wall, at its bottom. */
export const waterHeater = defineObject<WaterHeaterOptions>((room, at, { tank, pipe, needle }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { height } = room.definition.bounds;
	const [radius, tall] = [0.78, 2.9];
	const enamel = materials.plastic(tank, { roughness: 0.35 });
	const copper = materials.plastic(pipe, { metalness: 0.65, roughness: 0.3 });
	const middle = z + radius + 0.08;

	const body = room.solid(materials.cylinder(radius, radius, tall, 36), enamel, [x, y + tall / 2, middle], { round: true });
	for (const [level, wide] of [[0, 0.7], [tall, 0.7]]) {
		room.decor(materials.cylinder(wide, wide, 0.16, 32), enamel, [x, y + level, middle]);
	}
	for (const level of [0.55, tall - 0.55]) {
		room.decor(materials.cylinder(radius + 0.015, radius + 0.015, 0.07, 36), copper, [x, y + level, middle]);
	}
	for (const side of [-1, 1]) {
		room.decor(materials.cylinder(0.06, 0.06, height - y - tall, 12), copper, [x + side * 0.35, (height + y + tall) / 2, middle]);
	}
	room.decor(materials.cylinder(0.06, 0.06, y, 12), copper, [x, y / 2, middle]);
	room.decor(materials.cylinder(0.12, 0.12, 0.06, 6), materials.plastic(needle), [x, y - 0.5, middle + 0.1], { rotation: [Math.PI / 2, 0, 0] });

	const dial = new MeshStandardMaterial({
		map: materials.paint(128, 128, (context) => {
			context.fillStyle = "#efe6d0";
			context.fillRect(0, 0, 128, 128);
			context.lineWidth = 9;
			for (const [color, from, to] of [["#3f8f86", 0.8, 1.6], ["#c8452c", 1.7, 2.2]] as const) {
				context.strokeStyle = color;
				context.beginPath();
				context.arc(64, 64, 44, Math.PI * from, Math.PI * to);
				context.stroke();
			}
		}),
		roughness: 0.5,
	});
	const face = middle + radius;
	room.decor(materials.cylinder(0.32, 0.32, 0.1, 28), copper, [x, y + 1.6, face], { rotation: [Math.PI / 2, 0, 0] });
	room.decor(new PlaneGeometry(0.4, 0.4), dial, [x, y + 1.6, face + 0.055], { castShadow: false });
	const pivot = new Group();
	pivot.position.set(x, y + 1.6, face + 0.065);
	pivot.rotation.z = 0.6;
	room.group.add(pivot);
	room.decor(materials.box(0.025, 0.17, 0.01, 0.004), materials.plastic(needle), [0, 0.07, 0], { parent: pivot, castShadow: false });

	return {
		label: "house.laundry.objects.heater",
		touch: [body],
		onTap: () => {
			for (let i = 0; i < 4; i++) room.after(i * randomBetween(0.16, 0.24), () => sound.knock("metal", 8 - i * 1.5, "metal"));
			void tweens.run(1.6, (t) => (pivot.rotation.z = 0.6 - Math.sin(t * Math.PI * 7) * 1.1 * (1 - t) ** 1.5), linear);
		},
	};
});
