import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	room.ambientLight(new HemisphereLight(0x9cc4c4, 0x2a2a26, 0.9));
	const front = room.ambientLight(new PointLight(0xffdcb4, 10, 16, 1.6));
	front.position.set(1.5, 4.2, 5);
	return {};
});
