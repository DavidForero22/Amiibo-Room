import { CircleGeometry, TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { skyGlass } from "../../objects/weather/skyGlass";

/** Round window over the city, in the back wall. */
export const roundWindow = defineObject<{ radius: number; frame: number }>((room, { x, y, z }, { radius, frame }) => {
	const { materials } = room;
	const timber = materials.matte(frame);
	room.decor(new CircleGeometry(radius, 40), skyGlass(room, 1), [x, y, z + 0.02], { castShadow: false, receiveShadow: false, moves: true });
	room.decor(new TorusGeometry(radius, 0.11, 8, 40), timber, [x, y, z + 0.03]);
	room.decor(materials.box(0.07, radius * 2, 0.07, 0.02), timber, [x, y, z + 0.05]);
	room.decor(materials.box(radius * 2, 0.07, 0.07, 0.02), timber, [x, y, z + 0.05]);
	return {};
});
