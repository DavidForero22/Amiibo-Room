import { CylinderGeometry, LatheGeometry, TorusGeometry, Vector2 } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, vec } from "../../engine/math";
import { createSteam } from "../../objects/steam";
import type { Appliance } from "./appliance";
import type { Item } from "../../engine/Item";

const HEATING = 2.4;
const BOILING = 2.6;
/** How far the steam pushes. */
const REACH = 2.6;
const OUTLINE = [[0, 0], [0.4, 0], [0.43, 0.08], [0.4, 0.3], [0.27, 0.5], [0.12, 0.57], [0, 0.58]] as const;

/** Kettle on a small hob. When it boils it whistles, and its steam blows away whatever is in front. */
export const kettle = defineObject<{ color: number }, Appliance>((room, at, { color }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const enamel = materials.plastic(color);
	const dark = materials.plastic(0x231d1c);
	room.block([1.1, 0.07, 1], materials.plastic(0x1b1818), [x, y + 0.035, z], { corner: 0.03 });
	const ring = materials.glow(0xff4a1c, 3);
	room.decor(new TorusGeometry(0.43, 0.022, 8, 40), ring, [x, y + 0.08, z], { rotation: [Math.PI / 2, 0, 0], castShadow: false });
	const hot = room.switchable({ glows: [ring], on: false });

	const pot = room.solid(new LatheGeometry(OUTLINE.map(([r, h]) => new Vector2(r, h - 0.29)), 36), enamel, [x, y + 0.38, z], {
		round: true, moves: true,
	});
	const spout = room.decor(new CylinderGeometry(0.045, 0.09, 0.42, 16), enamel, [-0.42, 0.06, 0.12], { parent: pot, rotation: [0.25, 0, 0.85] });
	room.decor(new TorusGeometry(0.27, 0.035, 10, 28, Math.PI), dark, [0, 0.26, 0], { parent: pot });
	room.decor(materials.cylinder(0.05, 0.05, 0.08, 14), dark, [0, 0.33, 0], { parent: pot });
	const steam = createSteam(room, 0.22);
	const mouth = vec(x - 0.62, y + 0.6, z + 0.18);
	const outwards = vec(-0.85, 0.12, 0.5).normalize();

	/** Figures somebody left there that the steam has reached while they stood. */
	const blown = new Set<Item>();
	/** Knocked over, or off the worktop. */
	const isDown = ({ isFallen, position }: Item) => isFallen || position.y < y - 0.5;
	const blow = () => {
		steam.puff(mouth, { direction: outwards.clone().multiplyScalar(3.2), amount: 3, size: 0.7 });
		for (const item of room.items) {
			const { position, body, isGuided } = item;
			const away = position.clone().sub(mouth).setY(0);
			if (isGuided || Math.abs(position.y - y) > 0.8 || away.length() > REACH || away.dot(outwards) < 0) continue;
			if (item.figure && item.wasCarried && item.isUpright) blown.add(item);
			const push = body.mass() * randomBetween(0.9, 1.5);
			body.applyImpulse(outwards.clone().multiplyScalar(push), true);
		}
	};

	let isBusy = false;
	const boil = async () => {
		isBusy = true;
		sound.clunk();
		hot.on = true;
		await tweens.wait(HEATING);
		sound.whistle(BOILING);
		const home = pot.position.clone();
		let untilNext = 0;
		const stop = room.onFrame((dt) => {
			untilNext -= dt;
			pot.position.set(home.x + randomBetween(-0.008, 0.008), home.y + randomBetween(0, 0.012), home.z);
			if (untilNext > 0) return;
			untilNext = 0.13;
			blow();
			if ([...blown].some(isDown)) room.achieve("steamHurricane");
		});
		await tweens.wait(BOILING);
		stop();
		blown.clear();
		pot.position.copy(home);
		hot.on = false;
		isBusy = false;
	};

	return {
		label: "house.kitchen.objects.kettle",
		touch: [pot, spout],
		onTap: () => {
			if (!isBusy) void boil();
		},
		api: { isBusy: () => isBusy },
	};
});
