import { defineObject } from "../../engine/defineObject";

/** The slope of the roof on both sides, with its beams. */
export const rafters = defineObject<{ wood: number; boards: number }>((room, _at, { wood, boards }) => {
	const { materials } = room;
	const { left, right, back, front, height } = room.definition.bounds;
	const timber = materials.matte(wood);
	const lining = materials.matte(boards);
	const depth = front - back;
	const middle = (front + back) / 2;
	const [across, down] = [2.6, 2.1];
	const long = Math.hypot(across, down);
	const slope = Math.atan2(down, across);
	for (const side of [-1, 1]) {
		const edge = side < 0 ? left : right;
		const x = edge - (side * across) / 2;
		const y = height - down / 2;
		room.decor(materials.box(long + 0.3, 0.08, depth, 0.02), lining, [x, y + 0.06, middle], { rotation: [0, 0, -side * slope], castShadow: false });
		for (let z = back + 0.12; z < front; z += 1.9) {
			room.decor(materials.box(long + 0.3, 0.2, 0.18, 0.02), timber, [x, y - 0.06, z], { rotation: [0, 0, -side * slope], castShadow: false });
		}
	}
	for (let z = back + 0.12; z < front; z += 1.9) {
		room.decor(materials.box(right - left - across * 2 + 0.2, 0.2, 0.18, 0.02), timber, [(left + right) / 2, height - 0.1, z], { castShadow: false });
	}
	return {};
});
