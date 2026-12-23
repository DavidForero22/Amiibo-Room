import { HemisphereLight, PointLight, SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { followDaylight } from "../../objects/weather/daylight";

/** The moon or the sun through the roof, which gives the shadows, and a warm glow so colours can be told. */
export const moonlight = defineObject((room) => {
	followDaylight(room, room.ambientLight(new HemisphereLight(0x9fb6d0, 0x2c3a28, 1)), 1.5);
	const front = room.ambientLight(new PointLight(0xffd8a8, 11, 17, 1.5));
	front.position.set(1.5, 4, 5.4);

	const moon = room.ambientLight(new SpotLight(0xb9d0ff, 52, 24, 0.95, 0.7, 1.1));
	moon.position.set(-4.5, 6.6, 4.6);
	moon.target.position.set(0.8, 0.4, -2);
	followDaylight(room, moon, 62);
	moon.castShadow = true;
	moon.shadow.bias = -0.0004;
	moon.shadow.normalBias = 0.02;
	moon.shadow.camera.near = 1;
	room.scene.add(moon.target);
	room.shadowLight = moon;
	return {};
});
