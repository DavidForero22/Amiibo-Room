import { CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry } from "three";
import { defineObject } from "../engine/defineObject";
import type { TextKey } from "../engine/text";

const DRIP_EVERY = 1.9;

interface FaucetOptions {
	/** From its base down to where the water ends. */
	fall: number;
	label: TextKey;
}

interface FaucetApi {
	isRunning: () => boolean;
}

/** It drips all night. Tap it to run the water. */
export const faucet = defineObject<FaucetOptions, FaucetApi>((room, at, { fall, label }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const steel = materials.plastic(0xc9c9c4, { metalness: 0.75, roughness: 0.2 });
	const water = new MeshStandardMaterial({ color: 0xcfeaf2, transparent: true, opacity: 0.45, roughness: 0.1 });
	const bend = 0.3;
	const mouth = { y: y + 0.52, z: z + bend * 2 };

	const base = room.decor(materials.cylinder(0.1, 0.13, 0.12, 20), steel, [x, y + 0.06, z]);
	const pipe = room.decor(new CylinderGeometry(0.045, 0.045, 0.6, 14), steel, [x, y + 0.36, z]);
	const arch = room.decor(new TorusGeometry(bend, 0.045, 12, 24, Math.PI), steel, [x, y + 0.64, z + bend], {
		rotation: [0, Math.PI / 2, 0],
	});
	room.decor(new CylinderGeometry(0.045, 0.055, 0.12, 14), steel, [x, y + 0.59, mouth.z]);
	for (const side of [-1, 1]) {
		room.decor(materials.cylinder(0.07, 0.07, 0.08, 14), steel, [x + side * 0.28, y + 0.06, z]);
	}

	const stream = room.decor(new CylinderGeometry(0.035, 0.05, fall + 0.25, 12), water, [x, mouth.y - (fall + 0.25) / 2, mouth.z], {
		castShadow: false, moves: true,
	});
	stream.visible = false;
	const drop = room.decor(new SphereGeometry(0.035, 10, 8), water, [x, mouth.y, mouth.z], { castShadow: false, moves: true });

	let untilSound = 0;
	let drip = 0;
	return {
		label,
		touch: [base, pipe, arch],
		onTap: () => {
			stream.visible = !stream.visible;
			drop.visible = !stream.visible;
			untilSound = 0;
			sound.tick();
		},
		onFrame: (dt) => {
			if (stream.visible) {
				untilSound -= dt;
				stream.scale.x = 1 + Math.sin(room.time * 31) * 0.08;
				if (untilSound > 0) return;
				untilSound = 0.4;
				if (room.power === 1) sound.fizz(0.04, 0.6);
				return;
			}
			const before = drip;
			drip = (drip + dt) % DRIP_EVERY;
			// It swells, lets go and falls
			const falling = Math.max(0, drip - (DRIP_EVERY - 0.36));
			drop.scale.setScalar(Math.min(1, drip / 1.2));
			drop.position.y = mouth.y - 9.5 * falling ** 2;
			if (drip < before) sound.drip();
		},
		api: { isRunning: () => stream.visible },
	};
});
