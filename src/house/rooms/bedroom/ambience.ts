import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x6a5a78, 0x3a1a14, 0.75));
	const front = room.ambientLight(new PointLight(0xffc48a, 9, 14, 1.6));
	front.position.set(-1, 4.6, 5);
	return {};
});
