import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, Mesh, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { easeOut, randomBetween, randomPick, vec } from "../../engine/math";
import type { Surface } from "../../engine/surfaces";

const SIZE = { width: 3.3, depth: 1.75, field: 0.95, rim: 1.25 };
const WALL = 0.1;
const BALL = 0.085;
const GOAL = 0.32;
/** Where each bar goes across the field, and whose it is. */
const BARS = [-1.15, -0.4, 0.4, 1.15];

interface FootballTableOptions {
	wood: number;
	legs: number;
	field: number;
	teams: readonly [number, number];
}

/** Table football. Tap it and the bars spin and send the ball anywhere; a goal rings the bell. */
export const footballTable = defineObject<FootballTableOptions>((room, at, { wood, legs, field, teams }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, depth } = SIZE;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const rim = SIZE.rim - SIZE.field + 0.2;
	const middle = SIZE.rim - rim / 2;

	const ground = room.solid(materials.box(width - 0.1, 0.1, depth - 0.1, 0.01), materials.matte(field, { roughness: 1 }), [x, y + SIZE.field - 0.05, z]);
	const pitch: Surface = {
		y: y + SIZE.field, left: x - width / 2 + WALL, right: x + width / 2 - WALL,
		back: z - depth / 2 + WALL, front: z + depth / 2 - WALL, material: "plastic",
	};
	room.surfaces.push(pitch);
	const sides = [-1, 1].flatMap((side) => [
		room.block([width, rim, WALL], timber, [x, y + middle, z + side * (depth / 2 - WALL / 2)], { corner: 0.02 }),
		room.block([WALL, rim, depth], timber, [x + side * (width / 2 - WALL / 2), y + middle, z], { corner: 0.02 }),
	]);
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.02, 0.2, GOAL * 2, 0.005), materials.matte(0x17120f), [x + side * (width / 2 - WALL - 0.005), y + SIZE.field + 0.1, z], { castShadow: false });
		for (const edge of [-1, 1]) {
			room.block([0.16, SIZE.field - 0.1, 0.16], materials.matte(legs, { roughness: 0.55 }), [
				x + side * (width / 2 - 0.2), y + (SIZE.field - 0.1) / 2, z + edge * (depth / 2 - 0.2),
			], { corner: 0.02 });
		}
	}
	const chalk = materials.matte(0xdfe6d8);
	room.decor(materials.box(0.03, 0.006, depth - 0.25, 0.002), chalk, [x, y + SIZE.field + 0.003, z], { castShadow: false });

	const steel = materials.plastic(0xb9b4aa);
	const bars = BARS.map((across, i) => {
		const bar = new Group();
		bar.position.set(x + across, y + SIZE.rim + 0.02, z);
		room.group.add(bar);
		const hung = { parent: bar };
		const near = i % 2 ? 1 : -1;
		room.decor(materials.cylinder(0.025, 0.025, depth + 0.7, 8), steel, [0, 0, near * 0.2], { ...hung, rotation: [Math.PI / 2, 0, 0] });
		room.decor(materials.cylinder(0.06, 0.06, 0.26, 12), materials.plastic(0x17151b), [0, 0, near * (depth / 2 + 0.45)], { ...hung, rotation: [Math.PI / 2, 0, 0] });
		const shirt = materials.plastic(teams[i % 2]);
		for (const along of [-0.5, 0, 0.5]) {
			room.decor(materials.box(0.1, 0.34, 0.16, 0.02), shirt, [0, -0.06, along], hung);
			room.decor(new SphereGeometry(0.075, 12, 8), shirt, [0, 0.17, along], hung);
		}
		return bar;
	});

	const center = vec(x, y + SIZE.field + BALL + 0.01, z);
	const ball = room.loose(
		new Mesh(materials.keep(new SphereGeometry(BALL, 16, 12)), materials.plastic(0xf2ead8)),
		[ColliderDesc.ball(BALL).setDensity(0.8).setRestitution(0.7).setFriction(0.3)], center, { radius: BALL, height: BALL * 2 }
	);
	const isOnField = () => Math.abs(ball.position.x - x) < width / 2 && Math.abs(ball.position.z - z) < depth / 2;

	let isShot = false;
	return {
		label: "house.arcade.objects.football",
		touch: [ground, ...sides],
		onTap: () => {
			sound.knock("metal", 5, "plastic");
			bars.forEach((bar, i) => {
				const turn = (i % 2 ? -1 : 1) * Math.PI * 2;
				void tweens.run(0.7 + i * 0.08, (t) => (bar.rotation.z = turn * t), easeOut).then(() => (bar.rotation.z = 0));
			});
			if (ball.isGuided) return;
			if (!isOnField()) return void ball.flyTo(center, 0);
			isShot = true;
			ball.launch(vec(randomPick([-1, 1]) * randomBetween(5, 8), 0.4, randomBetween(-1.6, 1.6)), vec());
		},
		onFrame: () => {
			if (room.figuresOn(pitch).length) room.achieve("humanGoalkeeper");
			if (!isShot || ball.isGuided) return;
			if (!isOnField()) return void (isShot = false);
			const isGoal = Math.abs(ball.position.x - x) > width / 2 - WALL - BALL - 0.04 && Math.abs(ball.position.z - z) < GOAL;
			if (!isGoal) return;
			isShot = false;
			sound.ding();
			room.achieve("goal");
			void ball.flyTo(center, 0, { arc: 0.8, duration: 0.6 });
		},
	};
});
