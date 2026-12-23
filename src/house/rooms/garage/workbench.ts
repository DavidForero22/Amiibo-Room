import { defineObject } from "../../engine/defineObject";

interface WorkbenchOptions {
	width: number;
	height: number;
	wood: number;
	legs: number;
	drawers: number;
}

/** Heavy bench with a drawer unit and a vice. Two figures fit on it, and a radio. */
export const workbench = defineObject<WorkbenchOptions>((room, { x, y, z }, { width, height, wood, legs, drawers }) => {
	const { materials } = room;
	const depth = 1.5;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const dark = materials.matte(legs, { roughness: 0.55 });
	room.block([width, 0.16, depth], timber, [x, y + height - 0.08, z], { surface: "wood" });
	for (const side of [-1, 1]) {
		for (const edge of [-1, 1]) {
			room.block([0.18, height - 0.16, 0.18], dark, [x + side * (width / 2 - 0.15), y + (height - 0.16) / 2, z + edge * (depth / 2 - 0.15)], { corner: 0.02 });
		}
	}
	room.block([width - 0.4, 0.08, depth - 0.3], timber, [x, y + 0.35, z], { surface: "wood", corner: 0.02 });

	const red = materials.plastic(drawers);
	const steel = materials.plastic(0xb9b4aa);
	const unit = x + width / 2 - 1;
	room.block([1.3, height - 0.65, depth - 0.3], red, [unit, y + 0.39 + (height - 0.65) / 2, z], { corner: 0.02 });
	for (let i = 0; i < 3; i++) {
		const middle = y + 0.6 + i * 0.35;
		room.decor(materials.box(1.2, 0.3, 0.05, 0.02), red, [unit, middle, z + depth / 2 - 0.13]);
		room.decor(materials.box(0.5, 0.05, 0.06, 0.02), steel, [unit, middle + 0.05, z + depth / 2 - 0.09]);
	}

	const vice = x - width / 2 + 0.45;
	const jaw = z + depth / 2 - 0.35;
	room.block([0.42, 0.3, 0.3], materials.plastic(0x3d6f9e), [vice, y + height + 0.15, jaw], { corner: 0.02 });
	room.block([0.46, 0.22, 0.12], steel, [vice, y + height + 0.24, jaw + 0.27], { corner: 0.02 });
	room.decor(materials.cylinder(0.04, 0.04, 0.5, 10), steel, [vice, y + height + 0.12, jaw + 0.4], { rotation: [Math.PI / 2, 0, 0] });
	room.decor(materials.cylinder(0.02, 0.02, 0.4, 8), steel, [vice, y + height + 0.12, jaw + 0.62]);

	const top = y + height + 0.01;
	room.slotRow([x - width / 2 + 1.35, top, z], [x + width / 2 - 1.45, top, z], 2);
	return {};
});
