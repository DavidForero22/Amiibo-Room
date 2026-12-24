import { placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { turntable } from "./turntable";

/** Hopping to the beat does not take them off the floor. */
const HOP = 0.6;

/** Watches the dance floor. */
export const achievements = defineObject((room) => {
	room.every(0.5, () => {
		const dancers = placedByHand(room.figures).filter(({ isUpright, position, below }) => isUpright && position.y - below < HOP);
		if (room.get(turntable).isOn() && dancers.length >= 5) room.achieve("danceFloor");
	});
	return {};
});
