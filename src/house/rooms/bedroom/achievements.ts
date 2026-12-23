import { distanceOnFloor, tallestPile } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { television } from "./television";

/** Watches what is done with the things of the bedroom. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	const tv = room.get(television);
	const [cartridges, cushions] = [room.itemsOf("cartridge"), room.itemsOf("cushion")];
	/** They start by the television: those that have been somewhere else since. */
	const played = new Set<Item>();
	const isInBed = (figure: Item) => {
		const middle = figure.body.worldCom();
		return figure.isResting && !figure.isUpright && cushions.some(({ position, above }) =>
			middle.y > position.y && middle.y < position.y + above + 0.5 && distanceOnFloor(middle, position) < 0.7
		);
	};

	room.every(0.4, () => {
		const resting = cartridges.filter((cartridge) => cartridge.isResting);
		const beside = resting.filter(({ position }) => tv.isBeside(position));
		resting.filter((cartridge) => !beside.includes(cartridge)).forEach((cartridge) => played.add(cartridge));
		if (tv.isOn() && beside.length === cartridges.length && beside.every((cartridge) => played.has(cartridge))) achieve("lastGame");
		if (tallestPile(room, cushions, 0.45) >= 3) achieve("cushionFort");
		if (room.figures.filter(isInBed).length >= 3) achieve("pyjamaParty");
	});
	return {};
});
