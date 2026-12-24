import { defineObject } from "../../engine/defineObject";

/** Watches who comes up, and who falls. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	room.after(0.5, () => achieve("summit"));
	room.onLanding(({ item, by, isLost }) => {
		if (by === "hand" && isLost && item.figure) achieve("winglessBird");
	});
	return {};
});
