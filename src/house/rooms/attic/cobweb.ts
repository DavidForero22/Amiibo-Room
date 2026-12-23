import { BufferGeometry, Float32BufferAttribute, LineBasicMaterial, LineSegments, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp } from "../../engine/math";
import { groupAt } from "../../objects/leaves";

const SPOKES = 6;
const RINGS = 5;

interface CobwebOptions {
	size: number;
	/** How far the spider comes down. */
	drop: number;
}

/** Cobweb in the corner of the back wall and the roof, with its owner. Tap it and the spider comes down to look. `at` is the corner. */
export const cobweb = defineObject<CobwebOptions>((room, { x, y, z }, { size, drop }) => {
	const { materials, sound, tweens } = room;
	const points: number[] = [];
	const knot = (spoke: number, ring: number) => {
		const angle = -(spoke / SPOKES) * (Math.PI / 2);
		// Between two spokes the thread hangs towards the corner
		const reach = (ring / RINGS) * size * (spoke % 1 ? 0.88 : 1);
		return [-Math.cos(angle) * reach, Math.sin(angle) * reach, 0];
	};
	for (let spoke = 0; spoke <= SPOKES; spoke++) points.push(...knot(spoke, 0), ...knot(spoke, RINGS));
	for (let ring = 1; ring <= RINGS; ring++) {
		for (let spoke = 0; spoke < SPOKES; spoke++) {
			points.push(...knot(spoke, ring), ...knot(spoke + 0.5, ring), ...knot(spoke + 0.5, ring), ...knot(spoke + 1, ring));
		}
	}
	const threads = materials.keep(new LineBasicMaterial({ color: 0xb9b4b8, transparent: true, opacity: 0.5 }));
	const web = new LineSegments(materials.keep(new BufferGeometry().setAttribute("position", new Float32BufferAttribute(points, 3))), threads);
	web.position.set(x, y, z);
	room.group.add(web);
	// Lines are too thin to tap
	const pane = room.decor(materials.box(size, size, 0.05), materials.matte(0x000000), [x - size / 2, y - size / 2, z], { moves: true });
	pane.visible = false;

	const from = { x: x - size * 0.42, y: y - size * 0.42 };
	const spider = groupAt(room, from.x, from.y, z + 0.12);
	const black = materials.matte(0x1c1820);
	const part = { parent: spider };
	room.decor(new SphereGeometry(0.11, 12, 10), black, [0, 0, 0], part);
	room.decor(new SphereGeometry(0.07, 10, 8), black, [0, -0.13, 0.02], part);
	for (const side of [-1, 1]) {
		for (let i = 0; i < 4; i++) {
			room.decor(materials.cylinder(0.01, 0.01, 0.26, 4), black, [side * 0.14, 0.05 - i * 0.05, 0.02], { ...part, rotation: [0, 0, side * (0.9 + i * 0.35)] });
		}
	}
	const thread = new LineSegments(materials.keep(new BufferGeometry().setAttribute("position", new Float32BufferAttribute([0, 0, 0, 0, -1, 0], 3))), threads);
	thread.position.set(from.x, from.y, z + 0.12);
	thread.scale.y = 0.001;
	room.group.add(thread);

	let isDown = false;
	const lower = (goal: number, seconds: number) => {
		const start = spider.position.y;
		return tweens.run(seconds, (t) => {
			spider.position.y = lerp(start, goal, t);
			thread.scale.y = Math.max(0.001, from.y - spider.position.y);
		});
	};
	return {
		label: "house.attic.objects.cobweb",
		touch: [pane, spider],
		onTap: async () => {
			if (isDown) return;
			isDown = true;
			room.achieve("upstairsNeighbour");
			[784, 740, 698, 659].forEach((note, i) => room.after(i * 0.14, () => sound.note(note, 0.07)));
			await lower(from.y - drop, 1);
			await tweens.run(1.6, (t) => (spider.rotation.z = Math.sin(t * Math.PI * 6) * 0.25 * (1 - t)));
			sound.tick();
			await lower(from.y, 0.7);
			isDown = false;
		},
	};
});
