import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x8f9a88, 0x3a2418, 0.95));
	const front = room.ambientLight(new PointLight(0xffd2a0, 12, 17, 1.5));
	front.position.set(-3, 4.4, 5.2);
	return {};
});
