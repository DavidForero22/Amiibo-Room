import { defineObject } from "../../engine/defineObject";
import type { ItemKind } from "../../engine/Item";
import { faucet } from "../../objects/faucet";
import { kettle } from "./kettle";
import { microwave } from "./microwave";
import { table } from "./table";
import { toaster } from "./toaster";

/** Watches what is cooking. */
export const achievements = defineObject((room) => {
	const { achieve } = room;
	const { top } = room.get(table);
	const appliances = [room.get(toaster), room.get(microwave), room.get(kettle)];
	const served = (kind: ItemKind) => room.itemsOf(kind).filter((item) => item.isOn(top)).length;

	room.onLanding(({ item, by }) => {
		if (by === "toaster" && item.isUpright) achieve("astronaut");
	});
	room.onLeave(() => {
		if (room.get(faucet).isRunning()) achieve("waterLeak");
	});
	room.every(0.4, () => {
		if (appliances.every(({ isBusy }) => isBusy())) achieve("headChef");
		if (served("toast") >= 3 && served("orange") && served("mug")) achieve("fullBreakfast");
	});
	return {};
});
