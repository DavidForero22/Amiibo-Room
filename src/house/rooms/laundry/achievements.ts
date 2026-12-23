import { distanceOnFloor } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { basket } from "./basket";
import { drumMachine } from "./drumMachine";

/** Letting them go right over the basket is not throwing. */
const FAR_ENOUGH = 1;

/** Watches the machines and the basket. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	const machines = room.getAll(drumMachine);
	const { holds } = room.get(basket);
	/** Socks that got into the basket through the air. */
	const scored = new Set<Item>();

	room.every(0.1, () => {
		// Not waiting for them to land: they never lie quite still in there
		for (const pair of room.itemsOf("socks")) {
			if (pair.thrown && holds(pair) && distanceOnFloor(pair.thrown.from, pair.position) > FAR_ENOUGH) scored.add(pair);
		}
		if (machines.every(({ isWashingFigure }) => isWashingFigure())) achieve("laundryDuet");
		if (room.figures.some((figure) => figure.isResting && holds(figure))) achieve("hideout");
		scored.forEach((pair) => holds(pair) || scored.delete(pair));
		if (scored.size >= 3) achieve("threePointer");
	});
	return {};
});
