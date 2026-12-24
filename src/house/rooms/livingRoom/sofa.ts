import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group } from "three";
import { placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";

const SIZE = { width: 4.3, depth: 1.6, seat: 0.82, back: 1.55 };
const ARM = 0.38;

/** Sofa for three with good springs. Tap it and whoever is sitting goes up in the air. */
export const sofa = defineObject<{ color: number; legs: number }>((room, at, { color, legs }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, depth, seat, back } = SIZE;
	const fabric = materials.matte(color, { roughness: 1 });
	const wood = materials.matte(legs, { roughness: 0.55 });
	const inside = width - ARM * 2;

	room.block([width, 0.34, depth], fabric, [x, y + 0.36, z], { corner: 0.08 });
	const rear = room.block([width, back - 0.2, 0.36], fabric, [x, y + (back + 0.2) / 2, z - depth / 2 + 0.18], { surface: "soft", corner: 0.14 });
	const arms = [-1, 1].map((side) =>
		room.block([ARM, 0.95, depth], fabric, [x + (side * (width - ARM)) / 2, y + 0.67, z], { surface: "soft", corner: 0.14 })
	);
	for (const side of [-1, 1]) {
		for (const edge of [-1, 1]) {
			room.decor(materials.cylinder(0.07, 0.05, 0.22, 10), wood, [x + side * (width / 2 - 0.3), y + 0.11, z + edge * (depth / 2 - 0.25)]);
		}
	}

	const springs = new Group();
	springs.position.set(x, y + 0.5, z + 0.14);
	room.group.add(springs);
	const cushions = [-1, 0, 1].map((i) =>
		room.decor(materials.box(inside / 3 - 0.02, seat - 0.5, depth - 0.32, 0.09), fabric, [(i * inside) / 3, (seat - 0.5) / 2, 0], { parent: springs })
	);
	room.collider(ColliderDesc.cuboid(inside / 2, (seat - 0.5) / 2, depth / 2 - 0.16), [x, y + (seat + 0.5) / 2, z + 0.14]).setRestitution(0.9);
	room.surfaces.push({
		y: y + seat, left: x - inside / 2, right: x + inside / 2, back: z - depth / 2 + 0.36, front: z + depth / 2 - 0.05, material: "soft",
	});
	const spot = [y + seat + 0.01, z + 0.22] as const;
	room.slotRow([x - 1.15, ...spot], [x + 1.15, ...spot], 3);

	const isSitting = ({ x: across, y: up, z: deep }: { x: number; y: number; z: number }) =>
		Math.abs(across - x) < inside / 2 && Math.abs(deep - z) < depth / 2 && up > y + 0.4 && up < y + seat + 1;

	return {
		label: "house.livingRoom.objects.sofa",
		touch: [rear, ...arms, ...cushions],
		onTap: () => {
			sound.pop();
			void tweens.run(0.7, (t) => (springs.scale.y = 1 + Math.sin(t * Math.PI * 4) * 0.3 * (1 - t)));
			const sitting = room.items.filter((item) => !item.isGuided && isSitting(item.position));
			if (placedByHand(sitting.filter(({ figure }) => figure)).length >= 3) room.achieve("springs");
			for (const item of sitting) {
				item.launch(vec(0, randomBetween(6.5, 8.5), 0), vec(0, randomBetween(-1, 1), 0));
			}
		},
	};
});
