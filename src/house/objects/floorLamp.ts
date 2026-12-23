import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { CylinderGeometry, DoubleSide, MeshStandardMaterial, PointLight, SpotLight } from "three";
import { defineObject } from "../engine/defineObject";

interface FloorLampOptions {
	pole: number;
	shade: number;
	light: number;
}

const SHADE = { y: 3.55, height: 0.85, top: 0.45, bottom: 0.72 };

/** Tall lamp with a fabric shade. Tap it to switch it. */
export const floorLamp = defineObject<FloorLampOptions>((room, at, { pole, shade, light }) => {
	const { materials } = room;
	const { x, y, z } = at;
	const metal = materials.matte(pole, { roughness: 0.6 });
	const foot = room.solid(materials.cylinder(0.42, 0.46, 0.08), metal, [x, y + 0.04, z], { round: true });
	const stem = room.solid(materials.cylinder(0.04, 0.04, 3.3, 12), metal, [x, y + 1.7, z], { round: true });

	const fabric = materials.keep(
		new MeshStandardMaterial({
			color: shade, emissive: light, emissiveIntensity: 1.8, side: DoubleSide, roughness: 0.9,
		})
	);
	const cone = room.decor(new CylinderGeometry(SHADE.top, SHADE.bottom, SHADE.height, 40, 1, true), fabric, [x, y + SHADE.y, z], {
		castShadow: false,
	});
	room.collider(ColliderDesc.cylinder(0.42, 0.6), [x, y + SHADE.y, z]);

	// The shade casts no shadow, so its shape is in the lights: faint through the
	// fabric, strong through the two mouths. A bare bulb burns the wall next to it
	// and the light seems to come from there.
	const through = new PointLight(light, 6, 10, 0.8);
	through.position.set(x, y + SHADE.y, z);
	const mouth = (radius: number, direction: 1 | -1, strength: number) => {
		const beam = new SpotLight(light, strength, 10, Math.atan(radius / (SHADE.height / 2)), 0.5, 1.2);
		beam.position.copy(through.position);
		beam.target.position.set(x, y + SHADE.y + direction, z);
		room.scene.add(beam.target);
		return beam;
	};
	const power = room.lamp({
		lights: [through, mouth(SHADE.top, 1, 10), mouth(SHADE.bottom, -1, 14)],
		glows: [fabric],
	});

	return {
		label: "house.objects.lamp",
		touch: [cone, stem, foot],
		onTap: () => room.tapLamp(power),
	};
});
