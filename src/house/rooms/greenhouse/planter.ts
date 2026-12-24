import { Group, SphereGeometry, Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import { easeOutBack, lerp, vec } from "../../engine/math";
import { buildTuft } from "../../objects/leaves";
import type { Surface } from "../../engine/surfaces";

/** Size of the plants after each watering. */
const STAGES = [0.38, 0.62, 0.9];

interface PlanterOptions {
	width: number;
	height: number;
	wood: number;
	legs: number;
	pot: number;
	/** The plants, from left to right. */
	plants: readonly { leaf: number; flower: number }[];
}

interface PlanterApi {
	/** Where the pots are, with room for figures. */
	top: Surface;
	/** Above each plant. */
	spots: readonly Vector3[];
	/** Waters one of them. @returns true if it has just bloomed. */
	water: (plant: number) => boolean;
	/** From 0 to 1, how much the air moves the leaves. */
	sway: (amount: number) => void;
}

/** Potting table with plants that grow a bit each time they are watered. */
export const planter = defineObject<PlanterOptions, PlanterApi>((room, { x, y, z }, { width, height, wood, legs, pot, plants }) => {
	const { materials, tweens } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const dark = materials.matte(legs, { roughness: 0.55 });
	room.block([width, 0.14, 1.5], timber, [x, y + height - 0.07, z], { surface: "wood", corner: 0.02 });
	const top = room.surfaces.at(-1)!;
	room.block([width - 0.3, 0.08, 1.2], timber, [x, y + 0.45, z], { surface: "wood", corner: 0.02 });
	for (const side of [-1, 1]) {
		for (const edge of [-1, 1]) {
			room.block([0.14, height - 0.14, 0.14], dark, [x + side * (width / 2 - 0.12), y + (height - 0.14) / 2, z + edge * 0.62], { corner: 0.02 });
		}
	}

	const clay = materials.matte(pot);
	const soil = materials.matte(0x2c1d16);
	const gap = (width - 0.9) / Math.max(1, plants.length - 1);
	const grown = plants.map(({ leaf, flower }, i) => {
		const across = x - (width - 0.9) / 2 + gap * i;
		const back = z - 0.35;
		room.solid(materials.cylinder(0.3, 0.22, 0.42, 20), clay, [across, y + height + 0.21, back], { round: true });
		room.decor(materials.cylinder(0.34, 0.34, 0.1, 20), clay, [across, y + height + 0.42, back]);
		room.decor(materials.cylinder(0.28, 0.28, 0.02, 16), soil, [across, y + height + 0.475, back]);
		const plant = new Group();
		plant.position.set(across, y + height + 0.47, back);
		plant.scale.setScalar(STAGES[0]);
		room.group.add(plant);
		buildTuft(room, plant, { size: 1.05, leaves: 11, color: leaf });

		const bloom = new Group();
		bloom.scale.setScalar(0);
		plant.add(bloom);
		const petal = materials.matte(flower);
		for (const [side, up, deep] of [[0, 1.02, 0.1], [-0.34, 0.76, 0.2], [0.34, 0.82, 0.16]]) {
			for (let p = 0; p < 5; p++) {
				const angle = (p / 5) * Math.PI * 2;
				room.decor(new SphereGeometry(0.095, 8, 6), petal, [side + Math.cos(angle) * 0.1, up + Math.sin(angle) * 0.1, deep], { parent: bloom });
			}
			room.decor(new SphereGeometry(0.075, 8, 6), materials.matte(0xf0c050), [side, up, deep + 0.07], { parent: bloom });
		}
		return { plant, bloom, stage: 0, phase: i * 1.7 };
	});
	room.slotRow([x - width / 2 + 0.7, y + height + 0.01, z + 0.42], [x + width / 2 - 0.7, y + height + 0.01, z + 0.42], 3);

	let wind = 0;
	return {
		onFrame: () => {
			if (tweens.reducedMotion || wind < 0.01) return;
			for (const { plant, phase } of grown) plant.rotation.z = Math.sin(room.time * 3.1 + phase) * 0.07 * wind;
		},
		api: {
			top,
			spots: grown.map(({ plant }) => plant.position.clone().add(vec(0, 1.5, 0))),
			sway: (amount) => (wind = amount),
			water: (index) => {
				const one = grown[index];
				// In full bloom, the next watering starts it over
				one.stage = (one.stage + 1) % (STAGES.length + 1);
				const isBlooming = one.stage === STAGES.length;
				const from = { size: one.plant.scale.x, bloom: one.bloom.scale.x };
				const size = STAGES[Math.min(one.stage, STAGES.length - 1)];
				void tweens.run(0.9, (t) => {
					one.plant.scale.setScalar(lerp(from.size, size, t));
					one.bloom.scale.setScalar(Math.max(0, lerp(from.bloom, isBlooming ? 1 : 0, t)));
				}, easeOutBack);
				return isBlooming;
			},
		},
	};
});
