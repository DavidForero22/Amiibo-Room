import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { CylinderGeometry, DoubleSide, MeshStandardMaterial, PointLight } from "three";
import { defineObject } from "../engine/defineObject";

interface FloorLampOptions {
	pole: number;
	shade: number;
	light: number;
}

/** Tall lamp with a fabric shade. Tap the shade to switch it. */
export const floorLamp = defineObject<FloorLampOptions>((room, at, { pole, shade, light }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const metal = materials.matte(pole, { roughness: 0.6 });
	room.solid(materials.cylinder(0.42, 0.46, 0.08), metal, [x, y + 0.04, z], { round: true });
	room.solid(materials.cylinder(0.04, 0.04, 3.3, 12), metal, [x, y + 1.7, z], { round: true });

	const fabric = materials.keep(
		new MeshStandardMaterial({
			color: shade, emissive: light, emissiveIntensity: 1.3, side: DoubleSide, roughness: 0.9,
		})
	);
	const cone = room.decor(new CylinderGeometry(0.45, 0.72, 0.85, 40, 1, true), fabric, [x, y + 3.55, z], {
		castShadow: false,
	});
	room.collider(ColliderDesc.cylinder(0.42, 0.6), [x, y + 3.55, z]);

	const bulb = new PointLight(light, 30, 10, 1.6);
	bulb.position.set(x - 0.15, y + 3.4, z + 0.2);
	const power = room.switchable({ lights: [bulb], glows: [fabric] });

	return {
		label: "house.objects.lamp",
		touch: [cone],
		onTap: () => room.tapLamp(power),
	};
});
