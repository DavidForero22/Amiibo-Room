import { Group } from "three";
import { defineObject } from "../../engine/defineObject";
import { linear } from "../../engine/math";

const SIZE = { width: 3.7, height: 1.35 };
/** What each tool rings like, from left to right: a scale, so it can be played by ear. */
const NOTES = [523, 587, 659, 784, 880, 1047];

/** Tools hung in order. Tap the board and they ring one after another. */
export const toolboard = defineObject<{ board: number; handle: number }>((room, { x, y, z }, { board, handle }) => {
	const { materials, sound, tweens } = room;
	const { width, height } = SIZE;
	const back = room.decor(materials.box(width, height, 0.08, 0.02), materials.matte(board), [x, y, z + 0.04]);
	const steel = materials.plastic(0xc4c0b6);
	const grip = materials.plastic(handle);
	const wood = materials.plastic(0x8a5a38);

	/** Pieces of each tool, down from its nail: width, height, how far down, across and material. */
	const tools = [
		[[0.1, 0.8, 0.45, 0, wood], [0.42, 0.17, 0.1, 0, steel]],
		[[0.1, 0.7, 0.4, 0, steel], [0.24, 0.16, 0.06, 0, steel], [0.2, 0.14, 0.76, 0, steel]],
		[[0.09, 0.5, 0.28, 0, steel], [0.2, 0.13, 0.06, 0, steel], [0.17, 0.12, 0.54, 0, steel]],
		[[0.13, 0.36, 0.18, 0, grip], [0.05, 0.46, 0.56, 0, steel]],
		[[0.12, 0.3, 0.16, 0, grip], [0.05, 0.3, 0.44, 0, steel]],
		[[0.09, 0.52, 0.6, -0.08, grip], [0.09, 0.52, 0.6, 0.08, grip], [0.2, 0.3, 0.2, 0, steel]],
	] as const;
	const hung = tools.map((pieces, i) => {
		const nail = new Group();
		nail.position.set(x + (i - (tools.length - 1) / 2) * 0.58, y + height / 2 - 0.18, z + 0.13);
		room.group.add(nail);
		for (const [wide, tall, down, across, material] of pieces) {
			room.decor(materials.box(wide, tall, 0.06, 0.02), material, [across, -down, 0], { parent: nail });
		}
		return nail;
	});
	return {
		label: "house.garage.objects.tools",
		touch: [back, ...hung],
		onTap: () => {
			hung.forEach((nail, i) =>
				room.after(i * 0.13, () => {
					sound.note(NOTES[i], 0.14);
					void tweens.run(1.4, (t) => (nail.rotation.z = Math.sin(t * Math.PI * 6) * 0.28 * (1 - t) ** 2), linear);
				})
			);
		},
	};
});
