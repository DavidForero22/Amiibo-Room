import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x8a94a0, 0x3a2c20, 0.85));
	const front = room.ambientLight(new PointLight(0xffcf9a, 9, 16, 1.6));
	front.position.set(-2, 4.4, 5);
	return {};
});
