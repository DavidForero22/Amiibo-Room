import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { BoxGeometry, InstancedMesh, LatheGeometry, MeshStandardMaterial, Object3D, PointLight, Vector2 } from "three";
import { placedByHand } from "../../achievements/scene";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";
import { createSparks } from "../../objects/sparks";
import type { Item } from "../../engine/Item";

const SIZE = { width: 3.5, height: 2.3, depth: 1.1 };
const HEARTH = { width: 1.9, height: 1.5 };
const BREAST = { width: 2.6, depth: 0.5 };
const LIGHT = 13;
/** Where each flame stands, how big it is and how fast it dances. */
const FLAMES = [
	{ x: -0.34, size: 0.72, pace: 7.1 },
	{ x: 0.02, size: 1.05, pace: 5.3 },
	{ x: 0.38, size: 0.64, pace: 8.7 },
] as const;

/** Half a flame, from the bottom up: how wide it is at each height. */
const OUTLINE = [[0, 0], [0.7, 0.06], [1, 0.22], [0.86, 0.42], [0.5, 0.64], [0.2, 0.84], [0, 1]] as const;

interface FireplaceOptions {
	plaster: number;
	brick: string;
	mortar: string;
	mantel: number;
	log: number;
}

/** Lit fireplace with room for three on the mantel. Tap it to stir the fire. */
export const fireplace = defineObject<FireplaceOptions>((room, at, { plaster, brick, mortar, mantel, log }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, height, depth } = SIZE;
	const middle = z + depth / 2;
	const stone = materials.matte(plaster);

	const pillar = (width - HEARTH.width) / 2;
	const sides = [-1, 1].map((side) =>
		room.block([pillar, height, depth], stone, [x + (side * (width - pillar)) / 2, y + height / 2, middle], { corner: 0.02 })
	);
	const lintel = height - HEARTH.height;
	const beam = room.block([HEARTH.width + 0.04, lintel, depth], stone, [x, y + height - lintel / 2, middle], { corner: 0.02 });
	const bricks = materials.paint(256, 256, (context) => {
		context.fillStyle = mortar;
		context.fillRect(0, 0, 256, 256);
		for (let row = 0; row < 8; row++) {
			for (let column = -1; column < 4; column++) {
				context.fillStyle = brick;
				context.fillRect(column * 64 + (row % 2) * 32 + 2, row * 32 + 2, 60, 28);
				context.fillStyle = `rgba(20,8,4,${randomBetween(0, 0.3)})`;
				context.fillRect(column * 64 + (row % 2) * 32 + 2, row * 32 + 2, 60, 28);
			}
		}
	});
	const back = room.decor(new BoxGeometry(HEARTH.width, HEARTH.height, 0.06), new MeshStandardMaterial({ map: bricks, roughness: 1 }), [
		x, y + HEARTH.height / 2, z + 0.1,
	]);
	room.collider(ColliderDesc.cuboid(HEARTH.width / 2, HEARTH.height / 2, depth / 2), [x, y + HEARTH.height / 2, middle]);

	const board = y + height + 0.08;
	room.block([width + 0.5, 0.16, depth + 0.3], materials.matte(mantel, { roughness: 0.55 }), [x, board, middle + 0.12], { surface: "wood", corner: 0.03 });
	const shelf = room.surfaces.at(-1)!;
	room.slotRow([x - 1.3, board + 0.09, z + 0.95], [x + 1.3, board + 0.09, z + 0.95], 3);
	const rest = room.definition.bounds.height - height;
	room.block([BREAST.width, rest, BREAST.depth], stone, [x, y + height + rest / 2, z + BREAST.depth / 2], { corner: 0.02 });
	room.block([width + 0.2, 0.1, 0.9], stone, [x, y + 0.05, z + depth + 0.4], { surface: "floor", corner: 0.02 });

	const bark = materials.matte(log);
	for (const [across, up, deep, turn] of [[-0.05, 0.12, 0.62, 0.12], [0.1, 0.13, 0.86, -0.1], [0, 0.3, 0.74, 0.3]]) {
		room.decor(materials.cylinder(0.1, 0.1, 1.3, 10), bark, [x + across, y + up, z + deep], { rotation: [0, turn, Math.PI / 2] });
	}
	const outer = materials.glow(0xff6a1c, 1.5);
	const inner = materials.glow(0xffc04a, 2);
	/** All the flames of a layer in a single draw. */
	const layer = (radius: number, deep: number, glow: typeof outer) => {
		const shape = new LatheGeometry(OUTLINE.map(([wide, up]) => new Vector2(wide * radius, up)), 14);
		const mesh = new InstancedMesh(materials.keep(shape), materials.keep(glow), FLAMES.length);
		mesh.position.set(x, y + 0.3, z + deep);
		mesh.frustumCulled = false;
		room.group.add(mesh);
		materials.keep({ dispose: () => mesh.dispose() });
		return mesh;
	};
	const layers = [layer(0.24, 0.68, outer), layer(0.13, 0.84, inner)];
	const pose = new Object3D();

	const light = room.ambientLight(new PointLight(0xff8a3c, LIGHT, 9, 1.6));
	light.position.set(x, y + 1, z + depth + 1.1);
	const sparks = createSparks(room, [0xff8a2a, 0xffc04a, 0xff5a1c]);

	/** From 0, burning quietly, to 1, just stirred. */
	let heat = 0;
	let crackleAt = 3;
	/** Right in front of the fire. */
	const isAtFire = ({ position }: Item) =>
		Math.abs(position.x - x) < width / 2 && position.y < y + height && position.z < z + depth + 0.85;
	return {
		label: "house.livingRoom.objects.fireplace",
		touch: [...sides, beam, back],
		onTap: () => {
			heat = 1;
			if (placedByHand(room.figuresOn(shelf)).length >= 3) room.achieve("hearthWarmth");
			sound.knock("wood", 5, "wood");
			sound.fizz(0.12, 1.2);
			for (const delay of [0.1, 0.25, 0.5]) room.after(delay, () => sound.crackle());
			sparks.burst(vec(x, y + 0.7, z + depth), vec(0, 0.8, 0.8), 2.2, 0.7);
		},
		onFrame: (dt) => {
			heat = Math.max(0, heat - dt / 3);
			if (heat > 0 && room.itemsOf("cushion").some((cushion) => cushion.thrown && isAtFire(cushion))) room.achieve("tooClose");
			const { time } = room;
			const sway = tweens.reducedMotion ? 0 : 1;
			FLAMES.forEach(({ x: across, size, pace }, flame) => {
				const dance = (Math.sin(time * pace) + Math.sin(time * pace * 1.7 + 1)) * 0.09 * sway;
				pose.position.x = across;
				pose.rotation.z = dance * 0.6;
				layers.forEach((mesh, i) => {
					pose.scale.set(1 + heat * 0.3, size * (i ? 0.62 : 1) * (1 + dance + heat * 0.35), 1);
					pose.updateMatrix();
					mesh.setMatrixAt(flame, pose.matrix);
				});
			});
			for (const mesh of layers) mesh.instanceMatrix.needsUpdate = true;
			light.intensity = LIGHT * (1 + heat * 0.5 + (Math.sin(time * 9) + Math.sin(time * 13.7)) * 0.05 * sway);
			if (time < crackleAt) return;
			crackleAt = time + randomBetween(2, 6);
			sound.crackle();
		},
	};
});
