import { MeshStandardMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import type { TextKey } from "../../engine/text";
import { SONGS, type SongId } from "../../objects/songs";
import { turntable } from "./turntable";

const SIZE = 0.92;
const LEAN = -0.16;

/** A record leaning on the wall. Tap it to hear it. */
export const recordSleeve = defineObject<{ song: SongId; label: TextKey }>((room, { x, y, z }, { song, label }) => {
	const { materials, sound, tweens } = room;
	const { paper, ink } = SONGS[song];
	const cover = materials.paint(128, 128, (context) => {
		context.fillStyle = paper;
		context.fillRect(0, 0, 128, 128);
		context.strokeStyle = context.fillStyle = ink;
		context.lineWidth = 5;
		for (const radius of [22, 34, 46]) {
			context.beginPath();
			context.arc(64, 74, radius, Math.PI, 0);
			context.stroke();
		}
		context.fillRect(14, 82, 100, 5);
		context.fillRect(14, 96, 56, 5);
	});
	const sleeve = room.decor(
		materials.box(SIZE, SIZE, 0.05, 0.005), new MeshStandardMaterial({ map: cover, roughness: 0.75 }),
		[x, y + SIZE / 2, z], { rotation: [LEAN, 0, 0], moves: true }
	);
	return {
		label,
		touch: [sleeve],
		onTap: () => {
			sound.tick();
			void tweens.run(0.45, (t) => (sleeve.position.y = y + SIZE / 2 + Math.sin(t * Math.PI) * 0.22));
			room.get(turntable).play(song, vec(x, y + SIZE, z + 0.1));
		},
	};
});
