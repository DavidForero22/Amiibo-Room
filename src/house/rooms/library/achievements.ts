import { defineObject } from "../../engine/defineObject";
import { shelf } from "../../objects/shelf";
import { desk } from "./desk";

/** Watches the readers. */
export const achievements = defineObject((room) => {
	const readingLamp = room.get(desk).lamp;
	const highest = room.get(shelf).boards.at(-1)!;
	room.every(0.5, () => {
		if (room.figuresOn(highest).some((figure) => figure.wasCarried)) room.achieve("knowledge");
		const isOnlyLight = room.lamps.every((lamp) => lamp.on === (lamp === readingLamp));
		if (isOnlyLight && room.figures.length >= 5) room.achieve("readingRoom");
	});
	return {};
});
