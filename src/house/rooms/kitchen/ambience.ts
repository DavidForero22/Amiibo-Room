import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x7d92a0, 0x2e2418, 0.95));
	const front = room.ambientLight(new PointLight(0xffd9a8, 11, 15, 1.6));
	front.position.set(-2.5, 4.4, 5);
	return {};
});
