import { isOnTopOf } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { faucet } from "../../objects/faucet";
import { bathtub } from "./bathtub";
import { mirror } from "./mirror";

/** With this much water things float. */
const DEEP = 0.6;
/** Times in a row the sailor has to be seen on board. */
const SAILING = 3;

/** Watches who takes a bath. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	const tub = room.get(bathtub);
	let sailing = 0;

	room.every(0.3, () => {
		const isFull = tub.fill() === 1;
		if (isFull && room.itemsOf("duck").some(tub.holds)) achieve("duckAfloat");
		if (isFull && room.figures.filter(tub.holds).length >= 4) achieve("jacuzzi");
		if (tub.isOpen() && room.get(faucet).isRunning() && room.get(mirror).isMisty()) achieve("sauna");
		const boats = tub.fill() > DEEP ? room.itemsOf("paper").filter(tub.holds) : [];
		const hasSailor = boats.some((boat) => room.figures.some((figure) => figure.isUpright && isOnTopOf(room, figure, boat)));
		sailing = hasSailor ? sailing + 1 : 0;
		if (sailing >= SAILING) achieve("driftingBoat");
	});
	return {};
});
