import { PointLight, SphereGeometry, TorusGeometry } from "three";
import { defineObject } from "../../../engine/defineObject";
import { CAR } from "./carShape";

const RADIUS = 0.25;

interface HeadlightsApi {
	/** On for a moment, when the horn sounds. */
	flash: () => void;
}

/** The two round lights of the car. Tap one to switch both. */
export const headlights = defineObject<{ chrome: number; light: number }, HeadlightsApi>((room, { x, y, z }, { chrome, light }) => {
	const { materials } = room;
	const face = z + CAR.reach;
	const steel = materials.plastic(chrome, { metalness: 0.6 });
	const glass = materials.glow(light, 1.1);
	// Off, they are still pale glass
	glass.color.set(0x9a958a);
	glass.roughness = 0.25;
	const lamps = [-1, 1].flatMap((side) => {
		const across = x + side * (CAR.width / 2 - 0.36);
		const lens = room.decor(new SphereGeometry(RADIUS, 24, 12).scale(1, 1, 0.45), glass, [across, y + 0.95, face], { castShadow: false });
		return [lens, room.decor(new TorusGeometry(RADIUS, 0.045, 10, 28), steel, [across, y + 0.95, face])];
	});

	const pool = new PointLight(light, 7, 8, 1.4);
	pool.position.set(x, y + 1.5, face + 2.6);
	const power = room.switchable({ lights: [pool], glows: [glass], on: false });
	let isFlashing = false;
	return {
		label: "house.garage.objects.headlights",
		touch: lamps,
		onTap: () => {
			isFlashing = false;
			room.tapLamp(power);
		},
		api: {
			flash: () => {
				if (isFlashing || power.on) return;
				isFlashing = true;
				power.on = true;
				room.after(0.45, () => {
					if (isFlashing) power.on = false;
					isFlashing = false;
				});
			},
		},
	};
});
