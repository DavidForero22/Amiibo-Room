import { Fog, HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";

/** The glow of the city on the clouds, and the mist where the street gets lost. */
export const ambience = defineObject((room) => {
	room.scene.fog = new Fog(0x1a1a28, 30, 78);
	room.ambientLight(new HemisphereLight(0x7a7fa8, 0x3a2a28, 1.1));
	const front = room.ambientLight(new PointLight(0xffc48a, 16, 22, 1.4));
	front.position.set(-4, 6, 8);
	return {};
});
