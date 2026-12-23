import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { followDaylight } from "../../objects/weather/daylight";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	followDaylight(room, room.ambientLight(new HemisphereLight(0x6a5a78, 0x3a1a14, 0.75)), 1.2);
	const front = room.ambientLight(new PointLight(0xffc48a, 9, 14, 1.6));
	front.position.set(-1, 4.6, 5);
	return {};
});
