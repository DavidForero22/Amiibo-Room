import { Group } from "three";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { createPhoto, PHOTO, type Photo } from "./photo";

const SAG = 0.16;

interface PhotoLineApi {
	/** Takes the oldest photo down for a new one. @returns the sheet and what hangs it back. */
	take: () => { photo: Photo; peg: Group; hang: (subject?: string) => void };
	/** Whose photos are hanging, without repeating. */
	subjects: () => ReadonlySet<string>;
}

/** Photos drying on a string. Tap them and they swing. */
export const photoLine = defineObject<{ width: number; count: number; peg: number }, PhotoLineApi>((room, { x, y, z }, { width, count, peg }) => {
	const { materials, sound, tweens } = room;
	const heightAt = (part: number) => y - SAG * (1 - (part * 2 - 1) ** 2);
	const string = materials.matte(0x9a8a78);
	for (let i = 0; i < 10; i++) {
		const [from, to] = [i / 10, (i + 1) / 10];
		const drop = heightAt(to) - heightAt(from);
		room.decor(materials.cylinder(0.012, 0.012, Math.hypot(width / 10, drop), 5), string, [
			x + width * ((from + to) / 2 - 0.5), (heightAt(from) + heightAt(to)) / 2, z,
		], { rotation: [0, 0, Math.PI / 2 + Math.atan2(drop, width / 10)], castShadow: false });
	}
	const sheets = Array.from({ length: count }, (_, i) => {
		const part = (i + 0.5) / count;
		const nail = groupAt(room, x + width * (part - 0.5), heightAt(part), z + 0.02);
		const photo = createPhoto(room, nail);
		photo.mesh.position.set(0, -PHOTO.height / 2, 0);
		photo.develop(null, 1);
		// The pegs stay on the string: they are drawn together
		room.decor(materials.box(0.06, 0.16, 0.05, 0.01), materials.matte(peg), [nail.position.x, nail.position.y, z + 0.04], { castShadow: false });
		return { nail, photo };
	});
	const hung: (string | undefined)[] = sheets.map(() => undefined);
	let oldest = 0;
	let wind = 0;
	return {
		label: "house.darkroom.objects.photos",
		touch: sheets.map(({ nail }) => nail),
		onTap: () => {
			wind = 1;
			sound.whoosh(6);
		},
		onFrame: (dt) => {
			if (wind <= 0) return;
			wind = Math.max(0, wind - dt / 3);
			sheets.forEach(({ nail }, i) => {
				nail.rotation.x = tweens.reducedMotion ? 0 : Math.sin(room.time * 5 + i) * 0.4 * wind * wind;
			});
		},
		api: {
			take: () => {
				const { nail, photo } = sheets[oldest];
				const at = oldest;
				hung[at] = undefined;
				oldest = (oldest + 1) % count;
				return {
					photo,
					peg: nail,
					hang: (subject) => {
						hung[at] = subject;
						photo.mesh.position.copy(vec(0, -PHOTO.height / 2, 0));
						photo.mesh.rotation.set(0, 0, 0);
						wind = 0.7;
					},
				};
			},
			subjects: () => new Set(hung.filter((subject) => subject !== undefined)),
		},
	};
});
