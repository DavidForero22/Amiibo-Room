import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Color, CylinderGeometry, TorusGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { createMusicPlayer } from "../../objects/musicPlayer";
import type { SongId } from "../../objects/songs";

const SIZE = { width: 1.75, straight: 2, depth: 0.95 };
const TUBE = 0.055;

interface JukeboxOptions {
	wood: number;
	metal: number;
	/** Colours its tubes go through, one more on each beat. */
	lights: readonly number[];
	songs: readonly SongId[];
}

interface JukeboxApi {
	isOn: () => boolean;
}

/** Jukebox. Tap it for the next song and again to stop it. */
export const jukebox = defineObject<JukeboxOptions, JukeboxApi>((room, at, { wood, metal, lights, songs }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const { width, straight, depth } = SIZE;
	const radius = width / 2;
	const front = z + depth / 2;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const steel = materials.plastic(metal);

	const body = room.block([width, straight, depth], timber, [x, y + straight / 2, z], { corner: 0.03 });
	const dome = room.decor(
		new CylinderGeometry(radius, radius, depth, 32, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), timber,
		[x, y + straight, z], { rotation: [0, 0, 0] }
	);
	room.collider(ColliderDesc.ball(radius * 0.8), [x, y + straight, z]);

	const tubes = [0.74, 0.56].map((reach, i) => {
		const glow = materials.glow(lights[i], 2);
		const still = { castShadow: false };
		room.decor(new TorusGeometry(reach, TUBE, 8, 28, Math.PI), glow, [x, y + straight, front], still);
		for (const side of [-1, 1]) {
			room.decor(materials.cylinder(TUBE, TUBE, straight - 0.55, 8), glow, [x + side * reach, y + 0.55 + (straight - 0.55) / 2, front], still);
		}
		return glow;
	});
	const face = room.decor(materials.box(0.95, 0.72, 0.05, 0.02), materials.matte(0x241a22), [x, y + straight + 0.02, front]);
	for (let i = 0; i < 4; i++) {
		room.decor(materials.box(0.8, 0.09, 0.03, 0.01), materials.matte(0xe9d6b0), [x, y + straight - 0.22 + i * 0.16, front + 0.03], { castShadow: false });
	}
	for (let i = 0; i < 5; i++) {
		room.decor(materials.cylinder(0.04, 0.04, 0.05, 12), steel, [x - 0.32 + i * 0.16, y + 1.5, front + 0.02], { rotation: [Math.PI / 2, 0, 0] });
	}
	const grille = room.decor(materials.box(0.95, 0.85, 0.05, 0.02), materials.matte(0x241a22), [x, y + 0.85, front]);
	for (let i = 0; i < 6; i++) {
		room.decor(materials.box(0.05, 0.8, 0.05, 0.02), steel, [x - 0.4 + i * 0.16, y + 0.85, front + 0.03], { castShadow: false });
	}

	const power = room.switchable({ glows: tubes });
	let next = 0;
	let beat = 0;
	const player = createMusicPlayer(room, {
		onBeat: () => {
			beat++;
			tubes.forEach((glow, i) => glow.emissive.copy(new Color(lights[(beat + i) % lights.length])));
		},
	});
	return {
		label: "house.arcade.objects.jukebox",
		touch: [body, dome, face, grille],
		onTap: () => {
			sound.clunk();
			if (player.isOn) return player.stop();
			player.start(songs[next]);
			room.achieve("fullJukebox", songs[next]);
			power.flicker(0.4);
			next = (next + 1) % songs.length;
		},
		api: { isOn: () => player.isOn },
	};
});
