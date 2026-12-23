import { defineObject } from "../../engine/defineObject";

interface Box {
	/** From the middle of the pile. */
	at: readonly [x: number, y: number, z: number];
	size: readonly [width: number, height: number, depth: number];
	turn: number;
	/** A figure can stand on it. */
	isFree?: true;
}

interface BoxesOptions {
	pile: readonly Box[];
	cardboard: number;
	tape: number;
}

/** Cardboard boxes from the last move, never unpacked. */
export const boxes = defineObject<BoxesOptions>((room, { x, y, z }, { pile, cardboard, tape }) => {
	const { materials } = room;
	const paper = materials.matte(cardboard);
	const strip = materials.matte(tape);
	for (const { at: [across, up, deep], size: [width, height, depth], turn, isFree } of pile) {
		const middle = [x + across, y + up + height / 2, z + deep] as const;
		const rotation = [0, turn, 0] as const;
		room.block([width, height, depth], paper, middle, { rotation, corner: 0.02 });
		room.decor(materials.box(0.16, height + 0.012, depth + 0.012, 0.005), strip, middle, { rotation });
		if (!isFree) continue;
		// Inside the turned box: the surface has straight edges
		const reach = Math.min(width, depth) / 2 - 0.02;
		const top = y + up + height;
		room.surfaces.push({ y: top, left: middle[0] - reach, right: middle[0] + reach, back: middle[2] - reach, front: middle[2] + reach, material: "wood" });
		room.slotRow([middle[0], top + 0.01, middle[2]], [middle[0], top + 0.01, middle[2]], 1);
	}
	return {};
});
