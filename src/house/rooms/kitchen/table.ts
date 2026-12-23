import { MeshStandardMaterial, PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import type { Surface } from "../../engine/surfaces";

const SIZE = { width: 4.5, height: 1, depth: 2 };

interface TableOptions {
	wood: number;
	/** Colour of the squares of the tablecloth. */
	check: string;
}

interface TableApi {
	top: Surface;
}

/** Kitchen table with a chequered runner. New figures land here first. */
export const table = defineObject<TableOptions, TableApi>((room, at, { wood, check }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const { width, height, depth } = SIZE;
	const timber = materials.matte(wood, { roughness: 0.55 });
	room.block([width, 0.14, depth], timber, [x, y + height - 0.07, z], { surface: "wood" });
	const surface = room.surfaces.at(-1)!;
	for (const side of [-1, 1]) {
		for (const end of [-1, 1]) {
			room.solid(materials.cylinder(0.09, 0.06, height - 0.12, 14), timber, [
				x + side * (width / 2 - 0.25), y + (height - 0.12) / 2, z + end * (depth / 2 - 0.25),
			], { round: true });
		}
	}

	const cloth = materials.paint(64, 64, (context) => {
		context.fillStyle = "#efe1c2";
		context.fillRect(0, 0, 64, 64);
		context.fillStyle = check;
		context.globalAlpha = 0.55;
		context.fillRect(0, 0, 32, 64);
		context.fillRect(0, 0, 64, 32);
	}, [14, 5]);
	room.decor(
		new PlaneGeometry(width - 0.5, depth - 0.5).rotateX(-Math.PI / 2),
		new MeshStandardMaterial({ map: cloth, roughness: 1 }), [x, y + height + 0.006, z], { castShadow: false }
	);

	const top = y + height + 0.01;
	room.slotRow([x - 1.45, top, z + 0.45], [x + 1.15, top, z + 0.45], 3);
	room.slotRow([x - 1.45, top, z - 0.55], [x + 1.15, top, z - 0.55], 3);
	return { api: { top: surface } };
});
