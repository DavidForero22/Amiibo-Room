import { Group } from "three";
import { defineObject } from "../../../engine/defineObject";
import { lerp, randomBetween, vec } from "../../../engine/math";
import { createSteam } from "../../../objects/steam";
import { CAR } from "./carShape";

const OPEN = -0.95;
const THICK = 0.09;
/** Seconds the engine coughs before it closes. */
const COUGH = 2.6;

/** The hood, with room for two. Tap it: it flies open, throws them off and shows the engine coughing. */
export const hood = defineObject<{ color: number; chrome: number }>((room, { x, y, z }, { color, chrome }) => {
	const { materials, sound, tweens } = room;
	const { width, back, front } = CAR.hood;
	const long = front - back;
	const top = y + CAR.waist + 0.03;

	const hinge = new Group();
	hinge.position.set(x, top - THICK / 2, z + back);
	room.group.add(hinge);
	const part = { parent: hinge };
	const lid = room.decor(materials.box(width - 0.03, THICK, long, 0.04), materials.plastic(color), [0, 0, long / 2], part);
	room.decor(materials.box(0.06, 0.05, long - 0.25, 0.02), materials.plastic(chrome, { metalness: 0.6 }), [0, THICK / 2, long / 2], part);
	// What stands on it rests on something that does not move
	const solid = new Group();
	solid.visible = false;
	room.group.add(solid);
	room.block([width, THICK, long], materials.plastic(color), [x, top - THICK / 2, z + (back + front) / 2], { surface: "metal", parent: solid });
	room.slotRow([x - 0.5, top + 0.01, z + 1.5], [x + 0.5, top + 0.01, z + 1.5], 2);

	const steam = createSteam(room);
	let isBusy = false;
	const turn = (goal: number, seconds: number) => {
		const from = hinge.rotation.x;
		return tweens.run(seconds, (t) => (hinge.rotation.x = lerp(from, goal, t)));
	};
	const throwOff = () => {
		let passengers = 0;
		for (const item of room.items) {
			const { x: across, y: up, z: along } = item.position;
			const isOnIt = Math.abs(across - x) < width / 2 && along > z + back && along < z + front && up > top - 0.2 && up < top + 1;
			if (!isOnIt || item.isGuided) continue;
			if (item.figure && item.wasCarried) passengers++;
			item.launch(vec(randomBetween(-1.5, 1.5), randomBetween(6, 8), randomBetween(2.5, 4)), vec(randomBetween(-3, 3), 0, randomBetween(-3, 3)));
		}
		if (passengers >= 2) room.achieve("ejectorSeat");
	};
	return {
		label: "house.garage.objects.hood",
		touch: [lid],
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			sound.clunk();
			throwOff();
			await turn(OPEN, 0.3);
			sound.motor(COUGH, 1.2);
			for (const delay of [0.4, 1.2, 1.9]) {
				room.after(delay, () => {
					sound.knock("metal", 6, "metal");
					steam.puff(vec(x, y + 1.2, z + 1.4), { direction: vec(0, 1, 0.3), amount: 5, size: 0.7 });
				});
			}
			await tweens.wait(COUGH);
			await turn(0, 0.4);
			sound.knock("metal", 9, "metal");
			isBusy = false;
		},
	};
});
