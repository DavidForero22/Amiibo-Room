import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, PlaneGeometry, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp } from "../../engine/math";
import type { BackOpening } from "../../objects/roomShell";
import { followDaylight } from "../../objects/weather/daylight";
import { skyGlass, type View } from "../../objects/weather/skyGlass";

const SLATS = 14;
/** How much of it still shows when it is rolled up. */
const ROLLED = 0.09;
/** Where the houses of the street stand in their picture. */
const GROUND = 194;

interface ShutterOptions {
	opening: BackOpening;
	color: number;
	frame: number;
}

/** Roller shutter to the street. Tap it to open or close it, and the light of the street comes in. */
export const shutter = defineObject<ShutterOptions>((room, _at, { opening, color, frame }) => {
	const { materials, sound, tweens } = room;
	const { left, right, bottom, top } = opening;
	const { back } = room.definition.bounds;
	const [width, height, x] = [right - left, top - bottom, (left + right) / 2];
	const iron = materials.matte(frame, { roughness: 0.55 });
	const post = { castShadow: false };
	for (const edge of [left, right]) room.decor(materials.box(0.16, height, 0.14, 0.02), iron, [edge, bottom + height / 2, back + 0.02], post);
	room.decor(materials.box(width + 0.4, 0.42, 0.42, 0.02), iron, [x, top + 0.12, back + 0.12]);

	const [wide, tall] = [width + 2.4, height + 1.9];
	room.decor(new PlaneGeometry(wide, tall), skyGlass(room, wide / tall, STREET), [x, bottom + height / 2 + 0.2, back - 1.3], {
		castShadow: false, receiveShadow: false, moves: true,
	});
	room.collider(ColliderDesc.cuboid(width / 2, height / 2, 0.1), [x, bottom + height / 2, back - 0.1]);

	// It hangs from its top edge, and gathers there
	const roll = new Group();
	roll.position.set(x, top, back - 0.08);
	room.group.add(roll);
	const slat = height / SLATS;
	const slats = Array.from({ length: SLATS }, (_, i) =>
		room.decor(materials.box(width, slat - 0.025, 0.08, 0.02), materials.matte(color, { roughness: 0.5 }), [0, -slat * (i + 0.5), 0], { parent: roll })
	);
	room.decor(materials.box(0.5, 0.06, 0.12, 0.02), materials.matte(frame, { roughness: 0.5 }), [0, -height + 0.24, 0.07], { parent: roll });
	room.decor(materials.box(width - 0.05, height, 0.02, 0.005), materials.matte(0x2a2826, { roughness: 0.5 }), [0, -height / 2, -0.03], { parent: roll });

	const moon = room.ambientLight(new PointLight(0x9fc0ff, 12, 10, 1.4));
	moon.position.set(x, bottom + height - 0.6, back + 1.2);
	followDaylight(room, moon, 34, () => (1 - roll.scale.y) / (1 - ROLLED));
	let isOpen = false;
	let isMoving = false;
	room.every(0.5, () => {
		if (isOpen && !isMoving && room.lamps.every((lamp) => !lamp.on)) room.achieve("moonlight");
	});
	return {
		label: "house.garage.objects.shutter",
		touch: slats,
		onTap: async () => {
			if (isMoving) return;
			isMoving = true;
			isOpen = !isOpen;
			const from = roll.scale.y;
			const goal = isOpen ? ROLLED : 1;
			for (let i = 0; i < 9; i++) room.after(i * 0.15, () => sound.knock("metal", 3, "metal"));
			await tweens.run(1.5, (t) => (roll.scale.y = lerp(from, goal, t)));
			sound.clunk();
			isMoving = false;
		},
	};
});

const drawStreet = (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.scale(width / 320, height / 256);
	for (const [x, wide, tall] of [[0, 62, 88], [58, 74, 62], [128, 58, 104], [184, 80, 70], [260, 60, 96]]) {
		const roof = GROUND - tall;
		context.fillStyle = x % 4 ? "#a88878" : "#8b949c";
		context.fillRect(x, roof, wide, tall);
		context.fillStyle = "#6a5860";
		context.beginPath();
		context.moveTo(x - 4, roof);
		context.lineTo(x + wide / 2, roof - 24);
		context.lineTo(x + wide + 4, roof);
		context.fill();
		context.fillStyle = x % 4 ? "#e8a03a" : "#4a5570";
		context.fillRect(x + 14, roof + 16, 11, 14);
		context.fillRect(x + wide - 25, roof + 16, 11, 14);
	}
	context.fillStyle = "#6f7076";
	context.fillRect(0, GROUND, 320, 62);
	context.fillStyle = "#a8a49c";
	context.fillRect(0, GROUND, 320, 6);
};

/** The street at the back. */
const STREET: View = { draw: drawStreet, land: { horizon: 0x37456e, zenith: 0x101a38, moon: [0.34, 0.76, 0.058] } };
