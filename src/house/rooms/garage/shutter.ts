import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, MeshBasicMaterial, PlaneGeometry, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp } from "../../engine/math";
import type { BackOpening } from "../../objects/roomShell";

const SLATS = 14;
/** How much of it still shows when it is rolled up. */
const ROLLED = 0.09;

interface ShutterOptions {
	opening: BackOpening;
	color: number;
	frame: number;
}

/** Roller shutter to the street. Tap it to open or close it, and the moonlight comes in. */
export const shutter = defineObject<ShutterOptions>((room, _at, { opening, color, frame }) => {
	const { materials, sound, tweens } = room;
	const { left, right, bottom, top } = opening;
	const { back } = room.definition.bounds;
	const [width, height, x] = [right - left, top - bottom, (left + right) / 2];
	const iron = materials.matte(frame, { roughness: 0.55 });
	const post = { castShadow: false };
	for (const edge of [left, right]) room.decor(materials.box(0.16, height, 0.14, 0.02), iron, [edge, bottom + height / 2, back + 0.02], post);
	room.decor(materials.box(width + 0.4, 0.42, 0.42, 0.02), iron, [x, top + 0.12, back + 0.12]);

	const street = materials.paint(320, 256, drawStreet);
	room.decor(new PlaneGeometry(width + 2.4, height + 1.9), new MeshBasicMaterial({ map: street }), [x, bottom + height / 2 + 0.2, back - 1.3], {
		castShadow: false, receiveShadow: false,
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

	const moon = new PointLight(0x9fc0ff, 12, 10, 1.4);
	moon.position.set(x, bottom + height - 0.6, back + 1.2);
	const power = room.switchable({ lights: [moon], on: false });
	let isMoving = false;
	return {
		label: "house.garage.objects.shutter",
		touch: slats,
		onTap: async () => {
			if (isMoving) return;
			isMoving = true;
			power.on = !power.on;
			const from = roll.scale.y;
			const goal = power.on ? ROLLED : 1;
			for (let i = 0; i < 9; i++) room.after(i * 0.15, () => sound.knock("metal", 3, "metal"));
			await tweens.run(1.5, (t) => (roll.scale.y = lerp(from, goal, t)));
			sound.clunk();
			isMoving = false;
		},
	};
});

/** The street at the back, by moonlight. */
const drawStreet = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const sky = context.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, "#101a38");
	sky.addColorStop(1, "#37456e");
	context.fillStyle = sky;
	context.fillRect(0, 0, width, height);
	context.fillStyle = "#f3dfae";
	context.beginPath();
	context.arc(width * 0.27, 62, 15, 0, Math.PI * 2);
	context.fill();
	for (const [x, wide, tall] of [[0, 62, 88], [58, 74, 62], [128, 58, 104], [184, 80, 70], [260, 60, 96]]) {
		const roof = height - 62 - tall;
		context.fillStyle = "#1a2140";
		context.fillRect(x, roof, wide, tall);
		context.beginPath();
		context.moveTo(x - 4, roof);
		context.lineTo(x + wide / 2, roof - 24);
		context.lineTo(x + wide + 4, roof);
		context.fill();
		context.fillStyle = x % 4 ? "#e8a03a" : "#5a6590";
		context.fillRect(x + 14, roof + 16, 11, 14);
		context.fillRect(x + wide - 25, roof + 16, 11, 14);
	}
	context.fillStyle = "#232738";
	context.fillRect(0, height - 62, width, 62);
	context.fillStyle = "#4a5068";
	context.fillRect(0, height - 62, width, 6);
};
