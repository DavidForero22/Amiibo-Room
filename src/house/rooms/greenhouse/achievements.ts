import { distanceOnFloor, placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { wallShelf } from "../../objects/wallShelf";
import { planter } from "./planter";

/** Just letting go of a pot leaves it standing. */
const FAR_ENOUGH = 3;

/** Watches the garden. */
export const achievements = defineObject((room) => {
	const potLight = room.get(wallShelf);
	const { top } = room.get(planter);
	room.onLanding(({ item, by, from, isLost }) => {
		const isFar = distanceOnFloor(from, item.position) > FAR_ENOUGH;
		if (by === "hand" && !isLost && isFar && item.kind === "cactus" && item.isUpright) room.achieve("flyingPot");
	});
	room.every(0.5, () => {
		if (potLight.isLit() && placedByHand(room.figuresOn(top)).length >= 5) room.achieve("livelyForest");
	});
	return {};
});
