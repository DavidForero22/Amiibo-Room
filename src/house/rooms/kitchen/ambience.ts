import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { followDaylight } from "../../objects/weather/daylight";

/** The faint light that keeps the dark corners readable. */
export const ambience = defineObject((room) => {
	followDaylight(room, room.ambientLight(new HemisphereLight(0x7d92a0, 0x2e2418, 0.95)), 1.4);
	const front = room.ambientLight(new PointLight(0xffd9a8, 11, 15, 1.6));
	front.position.set(-2.5, 4.4, 5);
	return {};
});
