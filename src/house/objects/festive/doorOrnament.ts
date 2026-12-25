import { MeshStandardMaterial, PlaneGeometry, type Object3D } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import type { Triple } from "../../engine/math";
import { bat, mask, wreath } from "./ornaments";
import { CLOVER_LEAVES, FESTIVE, PASTEL, PINE_LEAVES, SPRING_LEAVES } from "./palette";
import { Trimmings } from "./Trimmings";

const FEATHERS = [FESTIVE.teal, FESTIVE.mustard, FESTIVE.red, FESTIVE.cream, FESTIVE.red, FESTIVE.mustard, FESTIVE.teal];

/** Hangs from a door what goes with the season. It turns with the door if `leaf` does. `at` is its middle, on the wood. */
export const hangOnDoor = (room: LiveRoom, leaf: Object3D, [x, y, z]: Triple) => {
	if (!room.festivity) return;
	const trim = new Trimmings(room, leaf);
	switch (room.festivity) {
		case "carnival":
			mask(trim, [x, y - 0.1, z + 0.08], 0.68, FESTIVE.purple, FESTIVE.teal, FEATHERS);
			break;
		case "lunarNewYear":
			// Upside down, luck arrives
			banner(room, leaf, "福", [x, y, z + 0.05], 0.72, 0.72, Math.PI * 0.75);
			break;
		case "saintPatrick":
			wreath(trim, [x, y, z + 0.13], { radius: 0.5, leaves: CLOVER_LEAVES, fruit: [FESTIVE.gold], ribbon: 0xd88a30 });
			break;
		case "easter":
			wreath(trim, [x, y, z + 0.13], { radius: 0.48, leaves: SPRING_LEAVES, fruit: PASTEL, ribbon: 0xe08a90 });
			break;
		case "halloween":
			bat(trim, [x, y, z + 0.03], 0.55, 0.1);
			break;
		case "christmas":
			wreath(trim, [x, y, z + 0.13], { radius: 0.5, leaves: PINE_LEAVES, fruit: [FESTIVE.red], ribbon: FESTIVE.red });
	}
	trim.hang();
};

/** Golden characters on red paper, one under another if it is tall. */
export const banner = (room: LiveRoom, parent: Object3D, text: string, at: Triple, width: number, height: number, turn = 0) => {
	const letters = [...text];
	const isTall = height > width;
	const paper = room.materials.paint(Math.round(width * 180), Math.round(height * 180), (context, across, down) => {
		context.fillStyle = "#b8241a";
		context.fillRect(0, 0, across, down);
		const edge = Math.min(across, down);
		context.strokeStyle = "#efbf5a";
		context.lineWidth = edge * 0.03;
		context.strokeRect(edge * 0.05, edge * 0.05, across - edge * 0.1, down - edge * 0.1);
		context.fillStyle = "#f3c766";
		context.textAlign = "center";
		context.textBaseline = "middle";
		const size = isTall ? Math.min(across * 0.7, (down / letters.length) * 0.8) : down * 0.66;
		context.font = `700 ${size}px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", serif`;
		letters.forEach((letter, i) => {
			const along = (i + 0.5) / letters.length;
			context.fillText(letter, isTall ? across / 2 : across * along, isTall ? down * along : down * 0.53);
		});
	});
	room.decor(new PlaneGeometry(width, height), new MeshStandardMaterial({ map: paper, roughness: 0.7 }), at, {
		parent, rotation: [0, 0, turn], castShadow: false,
	});
};
