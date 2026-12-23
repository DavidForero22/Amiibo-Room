import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x8a86a8, 0x2c2030, 0.85));
	const front = room.ambientLight(new PointLight(0xffd9b0, 10, 16, 1.6));
	front.position.set(1, 4.4, 5);
	return {};
});
