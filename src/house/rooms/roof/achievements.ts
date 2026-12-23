import { defineObject } from "../../engine/defineObject";
import { stringLights } from "./stringLights";

/** Watches the party. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	room.after(0.5, () => achieve("summit"));
	room.onLanding(({ item, by, isLost }) => {
		if (by === "hand" && isLost && item.figure) achieve("winglessBird");
	});
	room.every(0.5, () => {
		if (room.get(stringLights).isOn() && room.figures.length >= 10) achieve("rooftopParty");
	});
	return {};
});
