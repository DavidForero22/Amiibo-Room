import { TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { buildClockFace } from "../../objects/clockFace";

const RADIUS = 0.5;

/** Round clock that tells the real time. */
export const wallClock = defineObject<{ rim: number }>((room, { x, y, z }, { rim }) => {
	room.decor(new TorusGeometry(RADIUS, 0.06, 12, 48), room.materials.plastic(rim), [x, y, z + 0.02]);
	return { onFrame: buildClockFace(room, [x, y, z], RADIUS, rim) };
});
