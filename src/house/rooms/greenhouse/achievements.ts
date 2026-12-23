import { defineObject } from "../../engine/defineObject";
import { wallShelf } from "../../objects/wallShelf";

/** Watches the garden. */
export const achievements = defineObject((room) => {
	const potLight = room.get(wallShelf);
	room.onLanding(({ item, by, isLost }) => {
		if (by === "hand" && !isLost && item.kind === "cactus" && item.isUpright) room.achieve("flyingPot");
	});
	room.every(0.5, () => {
		if (potLight.isLit() && room.figures.length >= 10) room.achieve("livelyForest");
	});
	return {};
});
