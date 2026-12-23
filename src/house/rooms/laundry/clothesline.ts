import { ExtrudeGeometry, Group, Shape } from "three";
import { defineObject } from "../../engine/defineObject";
import { linear } from "../../engine/math";

/** Outlines from the line down, as wide as they look. */
const PATTERNS = {
	shirt: [[-0.32, 0], [-0.72, -0.3], [-0.55, -0.55], [-0.4, -0.42], [-0.4, -1.15], [0.4, -1.15], [0.4, -0.42], [0.55, -0.55], [0.72, -0.3], [0.32, 0], [0, -0.14]],
	towel: [[-0.5, 0], [-0.5, -1.25], [0.5, -1.25], [0.5, 0]],
	sock: [[-0.13, 0], [-0.13, -0.5], [-0.17, -0.72], [0.2, -0.78], [0.24, -0.58], [0.13, -0.48], [0.13, 0]],
	shorts: [[-0.4, 0], [-0.5, -0.78], [-0.08, -0.8], [0, -0.36], [0.08, -0.8], [0.5, -0.78], [0.4, 0]],
} as const;

interface ClotheslineOptions {
	width: number;
	clothes: readonly { kind: keyof typeof PATTERNS; color: number; at: number }[];
	peg: number;
}

/** Clothes hung to dry. Tap them and a gust shakes them. `at` is the middle of the line. */
export const clothesline = defineObject<ClotheslineOptions>((room, at, { width, clothes, peg }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const still = { castShadow: false };
	room.decor(materials.cylinder(0.015, 0.015, width, 6), materials.matte(0xc9c2b0), [x, y, z], { ...still, rotation: [0, 0, Math.PI / 2] });
	const wood = materials.matte(peg);

	const hung = clothes.map(({ kind, color, at: along }) => {
		const shape = new Shape();
		PATTERNS[kind].forEach(([across, down], i) => (i ? shape.lineTo(across, down) : shape.moveTo(across, down)));
		const swing = new Group();
		swing.position.set(x + along, y, z);
		room.group.add(swing);
		const cloth = room.decor(
			new ExtrudeGeometry(shape, { depth: 0.03, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }),
			materials.matte(color, { roughness: 1 }), [0, 0, 0], { ...still, parent: swing }
		);
		const edge = PATTERNS[kind][0][0];
		for (const side of kind === "sock" ? [0] : [-1, 1]) {
			room.decor(materials.box(0.05, 0.17, 0.09, 0.01), wood, [x + along + side * edge, y + 0.02, z + 0.015], still);
		}
		return { swing, cloth };
	});

	let gust = 0;
	return {
		label: "house.laundry.objects.clothesline",
		touch: hung.map(({ cloth }) => cloth),
		onTap: () => {
			sound.whoosh(9);
			void tweens.run(2.6, (t) => (gust = (1 - t) ** 2), linear);
		},
		onFrame: () => {
			if (tweens.reducedMotion) return;
			hung.forEach(({ swing }, i) => {
				swing.rotation.x = Math.sin(room.time * 1.1 + i * 0.9) * 0.035 + Math.sin(room.time * 6 - i * 0.7) * 0.75 * gust;
			});
		},
	};
});
