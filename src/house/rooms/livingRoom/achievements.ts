import { defineObject } from "../../engine/defineObject";
import { turntable } from "./turntable";

/** Watches the dance floor. */
export const achievements = defineObject((room) => {
	room.every(0.5, () => {
		if (room.get(turntable).isOn() && room.figures.length >= 8) room.achieve("danceFloor");
	});
	return {};
});
