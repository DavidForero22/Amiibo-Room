import { defineObject } from "../../engine/defineObject";
import { linear } from "../../engine/math";
import { createMusicPlayer } from "../../objects/musicPlayer";
import type { SongId } from "../../objects/songs";

const SIZE = { width: 1.05, height: 0.62, depth: 0.36 };

/** Portable radio. Tap it to look for a station, and again to turn it off. */
export const radio = defineObject<{ color: number; light: number; stations: readonly SongId[] }>((room, { x, y, z }, { color, light, stations }) => {
	const { materials, sound, tweens } = room;
	const { width, height, depth } = SIZE;
	const front = z + depth / 2;
	const dark = materials.plastic(0x23201f);
	const steel = materials.plastic(0xb9b4aa);
	const box = room.block([width, height, depth], materials.plastic(color), [x, y + height / 2, z], { surface: "plastic", corner: 0.05 });
	const speaker = room.decor(materials.cylinder(0.21, 0.21, 0.04, 24), dark, [x - 0.24, y + 0.28, front], { rotation: [Math.PI / 2, 0, 0] });
	const glow = materials.glow(light, 1.4);
	room.decor(materials.box(0.44, 0.13, 0.03, 0.01), glow, [x + 0.24, y + 0.42, front + 0.01], { castShadow: false });
	const needle = room.decor(materials.box(0.02, 0.13, 0.02, 0.004), dark, [x + 0.24, y + 0.42, front + 0.035], { castShadow: false, moves: true });
	for (const side of [0.1, 0.38]) {
		room.decor(materials.cylinder(0.06, 0.06, 0.07, 14), steel, [x + side, y + 0.18, front + 0.02], { rotation: [Math.PI / 2, 0, 0] });
	}
	room.decor(materials.cylinder(0.012, 0.012, 0.8, 6), steel, [x + 0.62, y + height + 0.33, z], { rotation: [0, 0, -0.5] });

	const power = room.switchable({ glows: [glow], on: false });
	const player = createMusicPlayer(room, { onEnd: () => (power.on = false) });
	let next = 0;
	let isTuning = false;
	return {
		label: "house.garage.objects.radio",
		touch: [box, speaker],
		onTap: async () => {
			if (isTuning) return;
			sound.tick();
			if (player.isOn) {
				player.stop();
				power.on = false;
				return;
			}
			isTuning = true;
			power.on = true;
			sound.fizz(0.08, 0.9);
			const from = needle.position.x;
			const goal = x + 0.1 + (next / Math.max(1, stations.length - 1)) * 0.28;
			await tweens.run(0.8, (t) => (needle.position.x = from + (goal - from) * t + Math.sin(t * Math.PI * 3) * 0.06 * (1 - t)), linear);
			player.start(stations[next]);
			room.achieve("fineTuning", stations[next]);
			next = (next + 1) % stations.length;
			isTuning = false;
		},
	};
});
