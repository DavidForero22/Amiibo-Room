import { placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { television } from "./television";
import { turntable } from "./turntable";

/** Hopping to the beat does not take them off the floor. */
const HOP = 0.6;

/** Watches the dance floor and the cartridges. */
export const achievements = defineObject((room) => {
	const tv = room.get(television);
	const cartridges = room.itemsOf("cartridge");
	/** They start by the television: those that have been somewhere else since. */
	const played = new Set<Item>();
	room.every(0.5, () => {
		const dancers = placedByHand(room.figures).filter(({ isUpright, position, below }) => isUpright && position.y - below < HOP);
		if (room.get(turntable).isOn() && dancers.length >= 5) room.achieve("danceFloor");
		const resting = cartridges.filter((cartridge) => cartridge.isResting);
		const beside = resting.filter(({ position }) => tv.isBeside(position));
		resting.filter((cartridge) => !beside.includes(cartridge)).forEach((cartridge) => played.add(cartridge));
		if (tv.isOn() && beside.length === cartridges.length && beside.every((cartridge) => played.has(cartridge))) room.achieve("lastGame");
	});
	return {};
});
