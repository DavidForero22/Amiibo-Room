import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp } from "../../engine/math";
import type { Surface } from "../../engine/surfaces";

const SIZE = { width: 2.2, depth: 1.5 };
const FLOOR = 0.2;
const SHELF = 1.72;
const FREEZER = 3.26;
const TOP = 4.55;
const WALL = 0.12;
const OPEN_ANGLE = -1.62;
const MAGNETS = [
	[0.55, 2.5, 0xc8452c], [0.95, 2.15, 0x3d6f9e], [0.6, 1.8, 0xe8a03a], [1.25, 2.55, 0x4f9b6a], [1.4, 1.95, 0xd97a8c],
] as const;

/** Old rounded fridge. Open, it lights the kitchen and figures can be kept inside. */
export const fridge = defineObject<{ color: number }>((room, at, { color }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, depth } = SIZE;
	const enamel = materials.plastic(color);
	const inside = materials.glow(0xdcefff, 0.5);
	const steel = materials.plastic(0xc9c9c4, { metalness: 0.75, roughness: 0.2 });
	const front = z + depth / 2;

	// Hollow below, so there is something to see when it opens
	const body = FREEZER - FLOOR;
	room.block([width, FLOOR, depth], enamel, [x, y + FLOOR / 2, z]);
	room.block([width, body, WALL], enamel, [x, y + FLOOR + body / 2, z - depth / 2 + WALL / 2]);
	for (const side of [-1, 1]) {
		room.block([WALL, body, depth], enamel, [x + side * (width / 2 - WALL / 2), y + FLOOR + body / 2, z]);
	}
	const freezer = room.block([width, TOP - FREEZER, depth], enamel, [x, y + (TOP + FREEZER) / 2, z], {
		surface: "metal", corner: 0.14,
	});
	room.decor(materials.box(width - 0.12, TOP - FREEZER - 0.12, 0.14, 0.06), enamel, [x, y + (TOP + FREEZER) / 2, front + 0.05]);
	room.decor(materials.box(0.08, 0.7, 0.1, 0.03), steel, [x + width / 2 - 0.25, y + 3.75, front + 0.18]);
	room.decor(materials.box(width - WALL * 2, body - 0.04, 0.02, 0.005), inside, [x, y + FLOOR + body / 2, z - depth / 2 + WALL + 0.02], {
		castShadow: false,
	});
	const glass = materials.matte(0xbcd4da, { roughness: 0.35 });
	room.block([width - WALL * 2, 0.06, depth - 0.3], glass, [x, y + SHELF, z - 0.05], { corner: 0.01 });
	room.slotRow([x - 0.52, y + TOP + 0.01, z + 0.05], [x + 0.52, y + TOP + 0.01, z + 0.05], 2);

	// The door turns on its left edge, towards the room
	const hinge = new Group();
	hinge.position.set(x - width / 2, y + FLOOR, front);
	room.group.add(hinge);
	const part = { parent: hinge };
	const leaf = room.decor(materials.box(width, body - 0.03, 0.16, 0.07), enamel, [width / 2, body / 2, 0.08], part);
	room.decor(materials.box(0.08, 0.95, 0.1, 0.03), steel, [width - 0.25, body - 0.75, 0.22], part);
	for (const [mx, my, tint] of MAGNETS) {
		room.decor(materials.box(0.17, 0.17, 0.05, 0.03), materials.plastic(tint), [mx, my, 0.18], {
			...part, rotation: [0, 0, mx * 3],
		});
	}
	const lid = room.collider(ColliderDesc.cuboid(width / 2, body / 2, 0.08), [x, y + FLOOR + body / 2, front + 0.08]);

	const lamp = new PointLight(0xd6ecff, 10, 10, 1.3);
	lamp.position.set(x + 0.2, y + 2.4, front + 0.5);
	const power = room.switchable({ lights: [lamp], glows: [inside], on: false });

	// Only there to stand on while it is open
	const inner = { left: x - width / 2 + WALL, right: x + width / 2 - WALL, back: z - depth / 2 + WALL, front };
	const floors: Surface[] = [FLOOR, SHELF + 0.03].map((height) => ({ ...inner, y: y + height, material: "metal" }));

	let isOpen = false;
	const setOpen = async (open: boolean) => {
		if (open === isOpen) return;
		isOpen = open;
		power.on = open;
		lid.setEnabled(!open);
		if (open) room.surfaces.push(...floors);
		else {
			const shutIn = floors.flatMap((floor) => room.figuresOn(floor)).length;
			if (shutIn) room.achieve("coldHead");
			if (shutIn >= 5) room.achieve("iceAge");
			for (const floor of floors) room.surfaces.splice(room.surfaces.indexOf(floor), 1);
		}
		sound.creak();
		const from = hinge.rotation.y;
		await tweens.run(0.7, (t) => (hinge.rotation.y = lerp(from, open ? OPEN_ANGLE : 0, t)));
		if (!open) sound.knock("metal", 6, "soft");
	};

	return {
		label: "house.kitchen.objects.fridge",
		touch: [leaf, freezer],
		onTap: () => void setOpen(!isOpen),
	};
});
