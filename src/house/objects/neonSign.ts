import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { CatmullRomCurve3, Group, PointLight, TubeGeometry, Vector3, type Mesh } from "three";
import { defineObject } from "../engine/defineObject";
import type { TextKey } from "../engine/text";
import { FESTIVE_COLORS } from "./festive/palette";

export interface NeonTube {
	/** Seen from the front, from the middle of the sign. */
	points: readonly (readonly [number, number])[];
	/** It ends where it starts. */
	closed?: true;
	/** Straight between points instead of rounded. */
	straight?: true;
	/** If it is not the colour of the sign. */
	color?: number;
}

interface NeonSignOptions {
	tubes: readonly NeonTube[];
	width: number;
	height: number;
	light: number;
	strength?: number;
	litAt?: number;
	/** On some festivities it changes colour. */
	isFestive?: true;
	label: TextKey;
}

/** Neon sign on the wall. Tap it to switch it. */
export const neonSign = defineObject<NeonSignOptions>((room, at, { tubes, width, height, light: usual, strength = 1, litAt, isFestive, label }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const tint = isFestive && room.festivity ? FESTIVE_COLORS[room.festivity].neon : undefined;
	const light = tint ?? usual;
	const gases = new Map([[light, materials.glow(light, 4.5)]]);
	const gasTubes: Mesh[] = [];
	for (const { points, closed = false, straight, color: own } of tubes) {
		const color = tint ?? own ?? usual;
		const gas = gases.get(color) ?? materials.glow(color, 4.5);
		gases.set(color, gas);
		const path = points.map(([across, up]) => new Vector3(across, up, 0));
		const curve = new CatmullRomCurve3(path, closed, "catmullrom", straight ? 0 : 0.5);
		gasTubes.push(room.decor(new TubeGeometry(curve, points.length * (straight ? 6 : 10), 0.035, 8, closed), gas, [x, y, z], { castShadow: false }));
	}

	// Thin tubes are hard to hit: the whole sign reacts
	const area = new Group();
	const touch = room.decor(materials.box(width, height, 0.05), materials.matte(0x000000), [x, y, z], {
		parent: area, castShadow: false,
	});
	area.visible = false;
	room.group.add(area);
	room.collider(ColliderDesc.cuboid(width / 2 - 0.1, height / 2 - 0.1, 0.05), [x, y, z]);

	const halo = new PointLight(light, 13 * strength, 7, 1.5);
	halo.position.set(x, y - 0.05, z + 1);
	const power = room.lamp({ lights: [halo], glows: [...gases.values()], litAt, label });

	return { label, touch: [touch], outline: gasTubes, isLocked: () => !power.works, onTap: () => room.tapLamp(power) };
});
