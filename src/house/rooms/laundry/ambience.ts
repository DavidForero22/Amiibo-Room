import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x8fa3b8, 0x2b2826, 0.95));
	const front = room.ambientLight(new PointLight(0xffd2a0, 10, 16, 1.6));
	front.position.set(-2, 4.2, 5);
	return {};
});
