import { defineObject } from "../../engine/defineObject";
import { television } from "./television";

const TRAVEL = 0.035;

/** Red button under the dial of the television. The tape comes out like a shot. */
export const ejectButton = defineObject((room) => {
	const { materials, tweens } = room;
	const { button, eject, hasTape } = room.get(television);
	const cap = room.decor(materials.box(0.27, 0.2, 0.1, 0.04), materials.plastic(0xd8301f), [button.x, button.y, button.z], {
		castShadow: false, moves: true,
	});
	return {
		label: "house.livingRoom.objects.eject",
		touch: [cap],
		isLocked: () => !hasTape(),
		onTap: () => {
			void tweens.run(0.22, (t) => (cap.position.z = button.z - Math.sin(t * Math.PI) * TRAVEL));
			eject();
		},
	};
});
