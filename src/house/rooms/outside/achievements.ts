import { defineObject } from "../../engine/defineObject";
import { houseFront } from "./houseFront";

/** Watches the windows of the house. */
export const achievements = defineObject((room) => {
	const { back } = room.definition.bounds;
	const front = room.get(houseFront);
	room.every(0.5, () => {
		if (front.areAllLit()) room.achieve("everyoneHome");
	});
	return {
		onFrame: () => {
			const hit = room.itemsOf("ball").some((ball) => ball.thrown && ball.position.z - ball.radius < back + 0.15 && front.isLitAt(ball.position));
			if (hit) room.achieve("firstShot");
		},
	};
});
