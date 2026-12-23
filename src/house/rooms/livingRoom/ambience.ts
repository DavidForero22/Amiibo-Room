import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x6f8794, 0x3a2016, 0.8));
	const front = room.ambientLight(new PointLight(0xffc890, 9, 16, 1.6));
	front.position.set(-3, 4.4, 5);
	return {};
});
