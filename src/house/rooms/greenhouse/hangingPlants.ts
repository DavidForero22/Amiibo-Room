import { defineObject } from "../../engine/defineObject";
import { buildTuft, groupAt } from "../../objects/leaves";

interface HangingPlantsOptions {
	/** Where each one hangs, across and towards you, and how far down. */
	spots: readonly (readonly [x: number, z: number, drop: number])[];
	pot: number;
	leaf: number;
}

interface HangingPlantsApi {
	/** From 0 to 1, how much the air moves them. */
	sway: (amount: number) => void;
}

/** Baskets of trailing leaves hung from the beams. Tap one and they all swing. */
export const hangingPlants = defineObject<HangingPlantsOptions, HangingPlantsApi>((room, _at, { spots, pot, leaf }) => {
	const { materials, sound, tweens } = room;
	const { height } = room.definition.bounds;
	const baskets = spots.map(([x, z, drop]) => {
		const cord = groupAt(room, x, height, z);
		const part = { parent: cord, castShadow: false };
		room.decor(materials.cylinder(0.012, 0.012, drop, 5), materials.matte(0x8f8068), [0, -drop / 2, 0], part);
		room.decor(materials.cylinder(0.3, 0.2, 0.3, 18), materials.matte(pot), [0, -drop, 0], { parent: cord });
		buildTuft(room, cord, { size: 0.85, leaves: 12, color: leaf, open: 2.3, at: [0, -drop + 0.12, 0] });
		return cord;
	});
	let wind = 0;
	let push = 0;
	return {
		label: "house.greenhouse.objects.baskets",
		touch: baskets,
		onTap: () => {
			push = 1;
			sound.creak();
		},
		onFrame: (dt) => {
			push = Math.max(0, push - dt / 4);
			const strength = Math.max(push * push * 3, wind);
			if (strength < 0.01 || tweens.reducedMotion) return;
			baskets.forEach((basket, i) => (basket.rotation.z = Math.sin(room.time * 2.6 + i * 1.3) * 0.08 * strength));
		},
		api: { sway: (amount) => (wind = amount) },
	};
});
