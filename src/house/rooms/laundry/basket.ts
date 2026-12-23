import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { CylinderGeometry, DoubleSide, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, UP, vec } from "../../engine/math";
import type { Item } from "../../engine/Item";

const SIZE = { radius: 0.85, base: 0.68, height: 1 };
const SIDES = 10;
const SOCK = 0.21;

interface BasketOptions {
	wicker: string;
	rim: number;
	/** One rolled pair of socks for each colour. */
	socks: readonly number[];
}

interface BasketApi {
	holds: (item: Item) => boolean;
}

/** Wicker basket to throw things into. Tap it: the socks jump out, or come back if they are all out. */
export const basket = defineObject<BasketOptions, BasketApi>((room, at, { wicker, rim, socks }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const { radius, base, height } = SIZE;
	const weave = materials.paint(64, 64, (context) => {
		context.fillStyle = wicker;
		context.fillRect(0, 0, 64, 64);
		for (let i = 0; i < 16; i++) {
			const [across, down] = [(i % 4) * 16, Math.floor(i / 4) * 16];
			context.fillStyle = (i + Math.floor(i / 4)) % 2 ? "rgba(40,20,8,0.45)" : "rgba(255,220,160,0.14)";
			context.fillRect(across + 1, down + 1, 14, 14);
		}
	}, [14, 3]);
	const wall = room.decor(
		new CylinderGeometry(radius, base, height, 28, 1, true),
		new MeshStandardMaterial({ map: weave, roughness: 0.9, side: DoubleSide }), [x, y + height / 2, z]
	);
	const edge = room.decor(new TorusGeometry(radius, 0.06, 8, 32), materials.matte(rim), [x, y + height, z], { rotation: [Math.PI / 2, 0, 0] });
	room.solid(materials.cylinder(base, base, 0.1, 24), materials.matte(rim), [x, y + 0.05, z], { round: true, surface: "soft" });
	for (let i = 0; i < SIDES; i++) {
		const angle = (i / SIDES) * Math.PI * 2;
		room.collider(
			ColliderDesc.cuboid(0.04, height / 2, 0.28), [x + Math.cos(angle) * 0.8, y + height / 2, z + Math.sin(angle) * 0.8],
			new Quaternion().setFromAxisAngle(UP, -angle)
		);
	}

	const holds = ({ position, isGuided }: Item) => !isGuided && Math.hypot(position.x - x, position.z - z) < radius && position.y < y + height;
	const inside = () => vec(x + randomBetween(-0.25, 0.25), y + 0.4, z + randomBetween(-0.25, 0.25));
	const pairs = socks.map((color, i) => {
		const ball = new Mesh(materials.keep(new SphereGeometry(SOCK, 18, 12)), materials.matte(color, { roughness: 1 }));
		const cuff = new Mesh(materials.keep(new TorusGeometry(SOCK * 0.72, 0.055, 8, 18)), materials.matte(rim, { roughness: 1 }));
		cuff.position.y = SOCK * 0.62;
		cuff.rotation.x = Math.PI / 2;
		ball.add(cuff);
		return room.loose(
			ball, [ColliderDesc.ball(SOCK).setDensity(0.3).setFriction(1)], vec(x + (i - 1) * 0.25, y + 0.4 + i * 0.1, z),
			{ radius: SOCK, foot: 0.08, height: SOCK * 2, kind: "socks", material: "soft" }
		);
	});

	return {
		label: "house.laundry.objects.basket",
		touch: [wall, edge],
		onTap: () => {
			sound.pop();
			const free = pairs.filter((pair) => !pair.isGuided);
			const kept = free.filter(holds);
			if (kept.length) {
				for (const pair of kept) {
					pair.launch(vec(randomBetween(-2.2, 2.2), randomBetween(9, 11), randomBetween(-0.5, 2)), vec(randomBetween(-6, 6), 0, randomBetween(-6, 6)));
				}
			} else free.forEach((pair) => void pair.flyTo(inside(), 0, { arc: 1.6, duration: 0.7 }));
		},
		api: { holds },
	};
});
