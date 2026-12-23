import { ConeGeometry, DoubleSide, MeshBasicMaterial, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { lights } from "./lights";

const REACH = 1.75;

/** Photo enlarger. Tap it: the head comes down, counts three seconds and goes back up. */
export const enlarger = defineObject<{ body: number; metal: number; light: number }>((room, { x, y, z }, { body, metal, light }) => {
	const { materials, sound, tweens } = room;
	const dark = materials.matte(body);
	const steel = materials.plastic(metal);
	const base = room.block([0.95, 0.08, 1], dark, [x, y + 0.04, z], { corner: 0.02 });
	room.decor(materials.box(0.62, 0.02, 0.7, 0.005), materials.matte(0xe0d8c8), [x, y + 0.095, z + 0.08]);
	const column = room.block([0.1, REACH + 0.3, 0.1], steel, [x, y + (REACH + 0.3) / 2, z - 0.4], { corner: 0.02 });

	const head = groupAt(room, x, y + REACH, z);
	const part = { parent: head };
	const pieces = [
		room.decor(materials.cylinder(0.12, 0.26, 0.42, 22), dark, [0, 0.12, 0.05], part),
		room.decor(materials.cylinder(0.2, 0.12, 0.2, 22), dark, [0, 0.42, 0.05], part),
		room.decor(materials.cylinder(0.12, 0.09, 0.2, 18), dark, [0, -0.18, 0.05], part),
		room.decor(materials.box(0.16, 0.16, 0.5, 0.02), dark, [0, 0.12, -0.25], part),
	];
	const ray = materials.keep(new MeshBasicMaterial({ color: light, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }));
	const cone = room.decor(new ConeGeometry(0.42, 1, 24, 1, true).translate(0, -0.5, 0), ray, [0, -0.28, 0.05], {
		parent: head, castShadow: false, receiveShadow: false, moves: true,
	});
	cone.visible = false;
	const lamp = new PointLight(light, 6, 4, 1.6);
	lamp.position.set(x, y + 0.6, z + 0.5);
	const power = room.switchable({ lights: [lamp], on: false });

	let isBusy = false;
	const lift = (goal: number) => {
		const from = head.position.y;
		return tweens.run(0.6, (t) => (head.position.y = lerp(from, goal, t)));
	};
	return {
		label: "house.darkroom.objects.enlarger",
		touch: [base, column, ...pieces],
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			if (!room.get(lights).isBright()) room.achieve("backlight");
			sound.hum(0.6);
			await lift(y + REACH - 0.4);
			cone.scale.y = REACH - 0.4 - 0.36;
			cone.visible = true;
			power.on = true;
			for (let i = 0; i < 3; i++) {
				sound.tick();
				await tweens.wait(0.8);
			}
			cone.visible = false;
			power.on = false;
			sound.ding();
			await lift(y + REACH);
			isBusy = false;
		},
	};
});
