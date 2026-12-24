import { distanceOnFloor, tallestPile } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";

/** Watches what is done with the things of the bedroom. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	const cushions = room.itemsOf("cushion");
	const isInBed = (figure: Item) => {
		const middle = figure.body.worldCom();
		return figure.isResting && !figure.isUpright && cushions.some(({ position, above }) =>
			middle.y > position.y && middle.y < position.y + above + 0.5 && distanceOnFloor(middle, position) < 0.7
		);
	};

	room.every(0.4, () => {
		if (tallestPile(room, cushions, 0.45) >= 3) achieve("cushionFort");
		if (room.figures.filter(isInBed).length >= 3) achieve("pyjamaParty");
	});
	return {};
});
