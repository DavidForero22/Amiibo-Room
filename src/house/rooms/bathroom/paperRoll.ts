import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh } from "three";
import { defineObject } from "../../engine/defineObject";

/** A roll of paper: it rolls away as soon as it falls. */
export const paperRoll = defineObject<{ paper: number; core: number }>((room, at, { paper, core }) => {
	const { materials } = room;
	const [radius, height] = [0.27, 0.46];
	const whole = new Group();
	whole.add(new Mesh(materials.cylinder(radius, radius, height, 28), materials.matte(paper)));
	whole.add(new Mesh(materials.cylinder(0.1, 0.1, height + 0.01, 18), materials.matte(core)));
	room.loose(whole, [ColliderDesc.cylinder(height / 2, radius).setDensity(0.35)], at, { kind: "paper", isFlat: true, radius, height, material: "soft" });
	return {};
});
