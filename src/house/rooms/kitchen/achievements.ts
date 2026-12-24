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
	const served = (kind: ItemKind) => room.itemsOf(kind).filter((item) => item.isOn(top));

	room.onLanding(({ item, by }) => {
		if (by === "toaster" && item.isUpright) achieve("astronaut", item.figure!.id);
	});
	room.onLeave(() => {
		if (room.get(faucet).isRunning()) achieve("waterLeak", "kitchen");
	});
	room.every(0.4, () => {
		if (appliances.every(({ isBusy }) => isBusy())) achieve("headChef");
		const toasts = served("toast").filter((toast) => toast.wasCarried);
		if (toasts.length >= 3 && served("orange").length && served("mug").length) achieve("fullBreakfast");
	});
	return {};
});
