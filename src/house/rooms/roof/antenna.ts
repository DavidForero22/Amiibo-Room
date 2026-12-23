import { SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { linear } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { stringLights } from "./stringLights";

/** Television aerial with a red light. Tap it: it shakes and catches some far-off station. */
export const antenna = defineObject<{ metal: number; height: number }>((room, { x, y, z }, { metal, height }) => {
	const { materials, sound, tweens } = room;
	const steel = materials.matte(metal, { roughness: 0.55 });
	const mast = groupAt(room, x, y, z);
	const part = { parent: mast };
	const pieces = [room.decor(materials.cylinder(0.04, 0.05, height, 10), steel, [0, height / 2, 0], part)];
	for (const [up, wide] of [[0.98, 0.7], [0.9, 1], [0.82, 1.3], [0.74, 1.6]]) {
		pieces.push(room.decor(materials.box(wide, 0.045, 0.045, 0.01), steel, [0, height * up, 0], part));
	}
	const red = materials.glow(0xff3a2a, 3);
	room.decor(new SphereGeometry(0.08, 12, 10), red, [0, height + 0.06, 0], { ...part, castShadow: false });
	const beacon = room.switchable({ glows: [red] });
	return {
		label: "house.roof.objects.antenna",
		touch: pieces,
		onTap: () => {
			sound.fizz(0.1, 0.9);
			if (room.get(stringLights).isOn()) room.achieve("distantSignal");
			beacon.flicker(1.4);
			[0.2, 0.42, 0.55, 0.8].forEach((delay, i) => room.after(delay, () => sound.note([988, 1319, 988, 1568][i], 0.05)));
			void tweens.run(1.8, (t) => (mast.rotation.z = Math.sin(t * Math.PI * 9) * 0.07 * (1 - t) ** 2), linear);
		},
		onFrame: () => {
			// Every two seconds, like all of them
			if (!tweens.reducedMotion) beacon.on = room.time % 2 < 1.2;
		},
	};
});
