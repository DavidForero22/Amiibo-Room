import { Group } from "three";
import { defineObject } from "../../engine/defineObject";
import { approach } from "../../engine/math";
import { createStreak } from "../../achievements/scene";

interface MailboxOptions {
	post: number;
	box: number;
	flag: number;
}

/** Its flag goes up when there is a parcel. Tap it to raise or lower it. */
export const mailbox = defineObject<MailboxOptions>((room, at, { post, box, flag }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const top = y + 1.75;
	room.block([0.18, 1.6, 0.18], materials.matte(post, { roughness: 0.55 }), [x, y + 0.8, z]);
	const tin = materials.plastic(box);
	const body = room.block([0.72, 0.5, 1.1], tin, [x, top, z], { corner: 0.2 });
	room.decor(materials.box(0.5, 0.06, 0.04, 0.01), materials.matte(0x1d1212), [x, top + 0.06, z + 0.55]);

	const arm = new Group();
	arm.position.set(x + 0.4, top, z + 0.1);
	room.group.add(arm);
	const paint = materials.plastic(flag);
	room.decor(materials.box(0.05, 0.62, 0.07, 0.02), paint, [0, 0.31, 0], { parent: arm });
	room.decor(materials.box(0.05, 0.22, 0.34, 0.02), paint, [0, 0.52, -0.16], { parent: arm });

	let isTurned = false;
	// Up and down five times
	const isRestless = createStreak(room, 10, 3);
	return {
		label: "house.outside.objects.mailbox",
		touch: [body],
		onTap: () => {
			isTurned = !isTurned;
			if (isRestless()) room.achieve("flagUp");
			sound.creak();
			// The lid shakes, and the tween keeps the shadow up to date
			void tweens.run(0.6, (t) => (body.rotation.z = Math.sin(t * Math.PI * 4) * 0.02 * (1 - t)));
		},
		onFrame: (dt) => {
			const isUp = room.giftReady !== isTurned;
			arm.rotation.x = approach(arm.rotation.x, isUp ? 0 : 1.5, 8, dt);
		},
	};
});
