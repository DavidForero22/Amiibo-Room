import { defineObject } from "../../engine/defineObject";
import { buildTuft } from "../../objects/leaves";

interface BigPlantOptions {
	pot: number;
	leaf: number;
	size: number;
	leaves?: number;
}

/** Large plant in a pot on the floor, to fill a corner. */
export const bigPlant = defineObject<BigPlantOptions>((room, { x, y, z }, { pot, leaf, size, leaves = 13 }) => {
	const { materials } = room;
	room.solid(materials.cylinder(0.5, 0.36, 0.75, 24), materials.matte(pot), [x, y + 0.375, z], { round: true });
	room.decor(materials.cylinder(0.54, 0.54, 0.12, 24), materials.matte(pot), [x, y + 0.75, z]);
	buildTuft(room, room.group, { size, leaves, color: leaf, at: [x, y + 0.7, z], open: 0.8 });
	return {};
});
