import { defineObject } from "../../engine/defineObject";
import { lerp } from "../../engine/math";
import { groupAt } from "../../objects/leaves";

const LEAN = 0.16;
const WIDTH = 0.85;

interface LadderOptions {
	height: number;
	/** Its two ends of the rail. */
	from: number;
	to: number;
	wood: number;
	metal: number;
}

/** Ladder on a rail, in front of the books. Tap it and it rolls to the other end. */
export const ladder = defineObject<LadderOptions>((room, { y, z }, { height, from, to, wood, metal }) => {
	const { materials, sound, tweens } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const brass = materials.matte(metal, { roughness: 0.55 });
	room.decor(materials.cylinder(0.035, 0.035, to - from + 1.4, 10), brass, [(from + to) / 2, y + height, z - 0.02], { rotation: [0, 0, Math.PI / 2] });

	const frame = groupAt(room, to, y, z);
	const part = { parent: frame };
	const long = height / Math.cos(LEAN);
	const foot = Math.sin(LEAN) * long;
	const pieces = [-1, 1].map((side) =>
		room.decor(materials.box(0.08, long, 0.1, 0.02), timber, [side * WIDTH / 2, height / 2, foot / 2], { ...part, rotation: [-LEAN, 0, 0] })
	);
	for (let i = 1; i < 9; i++) {
		const up = i / 9;
		pieces.push(room.decor(materials.box(WIDTH, 0.06, 0.12, 0.02), timber, [0, height * up, foot * (1 - up)], part));
	}
	for (const side of [-1, 1]) {
		room.decor(materials.cylinder(0.09, 0.09, 0.05, 14), brass, [side * WIDTH / 2, 0.09, foot], { ...part, rotation: [0, 0, Math.PI / 2] });
	}

	let isRolling = false;
	return {
		label: "house.library.objects.ladder",
		touch: pieces,
		onTap: async () => {
			if (isRolling) return;
			isRolling = true;
			const start = frame.position.x;
			const goal = Math.abs(start - to) < 0.1 ? from : to;
			for (let i = 0; i < 6; i++) room.after(i * 0.2, () => sound.knock("wood", 1.5, "metal"));
			await tweens.run(1.3, (t) => (frame.position.x = lerp(start, goal, t)));
			sound.knock("wood", 6, "wood");
			isRolling = false;
			room.achieve("bookworm");
		},
	};
});
