import { defineObject } from "../../engine/defineObject";
import { buildCabinet, type CabinetColors } from "./cabinetBody";

/** An arcade machine that has seen better days. Tap it: the picture jumps, and little else. */
export const brokenMachine = defineObject<CabinetColors>((room, at, colors) => {
	const { materials, sound, tweens } = room;
	const picture = materials.paint(200, 164, (context) => {
		context.fillStyle = "#1c1430";
		context.fillRect(0, 0, 200, 164);
		for (let i = 0; i < 40; i++) {
			context.fillStyle = ["#c8457a", "#35a8c8", "#e8a03a", "#3f9a4c"][(i * 7) % 4];
			context.fillRect((i % 8) * 25 + 3, Math.floor(i / 8) * 20 + 32, 19, 12);
		}
		context.fillStyle = "rgba(255,255,255,0.12)";
		for (const y of [18, 74, 80, 129]) context.fillRect(0, y, 200, 5);
	});
	const { touch } = buildCabinet(room, at, room.text("house.arcade.outOfOrder"), colors, picture);
	return {
		label: "house.arcade.objects.broken",
		touch,
		onTap: () => {
			sound.knock("wood", 6, "wood");
			room.achieve("outOfService");
			sound.fizz(0.1, 0.5);
			void tweens.run(0.6, (t) => (picture.offset.y = t < 1 && !tweens.reducedMotion ? Math.sin(t * 40) * 0.08 * (1 - t) : 0));
		},
	};
});
