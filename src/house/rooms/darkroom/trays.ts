import { PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { easeInOutSoft, randomPick, vec } from "../../engine/math";
import { photoOf } from "../../engine/figures/acrylic";
import { lights } from "./lights";
import { photoLine } from "./photoLine";
import type { Subject } from "./photo";

const TRAY = { width: 1.12, depth: 1.05, height: 0.16 };
const DEVELOPING = 3.4;
/** How many times the image is drawn while it comes out. */
const STEPS = 14;

/** Three baths on the bench. Tap them to develop a photo of one of the figures here. */
export const trays = defineObject<{ gap: number; colors: readonly number[]; liquid: number }>((room, { x, y, z }, { gap, colors, liquid }) => {
	const { materials, sound, tweens } = room;
	const { width, depth, height } = TRAY;
	const baths = colors.flatMap((color, i) => {
		const middle = x + (i - (colors.length - 1) / 2) * gap;
		const enamel = materials.plastic(color);
		const base = room.block([width, 0.05, depth], enamel, [middle, y + 0.03, z], { corner: 0.02 });
		for (const side of [-1, 1]) {
			room.block([0.06, height, depth], enamel, [middle + side * (width / 2 - 0.03), y + height / 2, z], { corner: 0.02 });
			room.block([width, height, 0.06], enamel, [middle, y + height / 2, z + side * (depth / 2 - 0.03)], { corner: 0.02 });
		}
		const water = room.decor(new PlaneGeometry(width - 0.1, depth - 0.1).rotateX(-Math.PI / 2), materials.plastic(liquid), [middle, y + 0.09, z], { castShadow: false });
		return [base, water];
	});

	let isBusy = false;
	return {
		label: "house.darkroom.objects.trays",
		touch: baths,
		onTap: async () => {
			if (isBusy) return;
			isBusy = true;
			room.get(lights).makeDark();
			const sitter = room.figures.length ? randomPick(room.figures) : undefined;
			const figure = sitter?.figure;
			const subject: Subject | null = sitter ? photoOf(sitter.mesh) : null;
			const { photo, peg, hang } = room.get(photoLine).take();
			const { mesh, develop } = photo;
			const flat = -Math.PI / 2;
			const spot = (tray: number) => peg.worldToLocal(vec(x + (tray - 1) * gap, y + 0.11, z));
			const slide = (goal: ReturnType<typeof vec>, turn: number, seconds: number, arc: number) => {
				const from = { position: mesh.position.clone(), turn: mesh.rotation.x };
				return tweens.run(seconds, (t) => {
					mesh.position.lerpVectors(from.position, goal, t);
					mesh.position.y += Math.sin(t * Math.PI) * arc;
					mesh.rotation.x = from.turn + (turn - from.turn) * t;
				}, easeInOutSoft);
			};
			develop(subject, 0);
			sound.whoosh(6);
			await slide(spot(0), flat, 0.7, 0.4);
			sound.gurgle();
			let step = 0;
			await tweens.run(DEVELOPING, (t) => {
				if (!tweens.reducedMotion) mesh.position.x += Math.sin(t * 40) * 0.0025;
				const now = Math.floor(t * STEPS);
				if (now === step) return;
				step = now;
				develop(subject, now / STEPS);
			});
			develop(subject, 1);
			for (const tray of [1, 2]) {
				await slide(spot(tray), flat, 0.5, 0.35);
				sound.drip();
				await tweens.wait(0.35);
			}
			await slide(vec(0, -0.45, 0.02), 0, 0.8, 0.2);
			hang(figure?.id);
			room.achieve("firstPhoto");
			if (figure?.isFavorite) room.achieve("favouritePortrait");
			if (room.get(photoLine).subjects().size >= 4) room.achieve("familyAlbum");
			sound.ding();
			isBusy = false;
		},
	};
});
