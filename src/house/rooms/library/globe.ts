import { Group, MeshStandardMaterial, SphereGeometry, TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";

const RADIUS = 0.62;
/** In radians per second: five quick taps. */
const TOP_SPEED = 30;

/** Old globe on a stand. Tap it and it spins until it tires. */
export const globe = defineObject<{ wood: number; brass: number }>((room, { x, y, z }, { wood, brass }) => {
	const { materials, sound } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const metal = materials.matte(brass, { roughness: 0.55 });
	const middle = y + 1.75;
	room.solid(materials.cylinder(0.42, 0.5, 0.12, 28), timber, [x, y + 0.06, z], { round: true });
	room.solid(materials.cylinder(0.07, 0.1, 0.95, 14), timber, [x, y + 0.55, z], { round: true });

	const axis = new Group();
	axis.position.set(x, middle, z);
	axis.rotation.z = -0.4;
	room.group.add(axis);
	const ring = room.decor(new TorusGeometry(RADIUS + 0.07, 0.03, 8, 36), metal, [0, 0, 0], { parent: axis });
	const map = materials.paint(512, 256, drawWorld);
	const ball = room.decor(new SphereGeometry(RADIUS, 32, 22), new MeshStandardMaterial({ map, roughness: 0.55 }), [0, 0, 0], { parent: axis, moves: true });

	let speed = 0;
	return {
		label: "house.library.objects.globe",
		touch: [ball, ring],
		onTap: () => {
			speed = Math.min(TOP_SPEED, speed + 9);
			if (speed === TOP_SPEED) room.achieve("aroundTheWorld");
			sound.whoosh(8);
		},
		onFrame: (dt) => {
			if (speed < 0.02) return;
			ball.rotation.y += speed * dt;
			speed *= Math.exp(-0.55 * dt);
		},
	};
});

/** A world that is on no map. */
const drawWorld = (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.fillStyle = "#3f6f78";
	context.fillRect(0, 0, width, height);
	context.strokeStyle = "rgba(235,215,170,0.35)";
	for (let i = 1; i < 12; i++) context.strokeRect((i * width) / 12, -2, width, height + 4);
	for (let i = 1; i < 6; i++) context.strokeRect(-2, (i * height) / 6, width + 4, height);
	for (const [x, y, size] of [[90, 90, 44], [130, 165, 34], [250, 80, 50], [290, 150, 38], [390, 105, 54], [440, 190, 26]]) {
		for (const [color, scale] of [["#8f7a48", 1.08], ["#c8ad6c", 1]] as const) {
			context.fillStyle = color;
			context.beginPath();
			for (let i = 0; i < 14; i++) {
				const angle = (i / 14) * Math.PI * 2;
				const reach = size * scale * (0.8 + 0.25 * Math.sin(i * 2.4 + x));
				context.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.8);
			}
			context.fill();
		}
	}
	context.fillStyle = "#e6dcc0";
	context.fillRect(0, 0, width, randomBetween(12, 16));
	context.fillRect(0, height - 14, width, 14);
};
