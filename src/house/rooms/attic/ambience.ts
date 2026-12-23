import { HemisphereLight, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { followDaylight } from "../../objects/weather/daylight";

/** The faint light that keeps the dark corners readable, and what comes in through the round window. */
export const ambience = defineObject<{ window: readonly [number, number] }>((room, _at, { window: [x, y] }) => {
	followDaylight(room, room.ambientLight(new HemisphereLight(0x8f94ac, 0x3a281c, 0.95)), 1.4);
	const front = room.ambientLight(new PointLight(0xffcf9a, 11, 16, 1.5));
	front.position.set(-2, 4.2, 5.2);
	const moon = room.ambientLight(new PointLight(0x9fbcff, 11, 9, 1.4));
	moon.position.set(x, y - 0.4, -2);
	followDaylight(room, moon, 22);
	return {};
});
