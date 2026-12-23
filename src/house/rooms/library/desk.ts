import { CylinderGeometry, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import type { LightSwitch } from "../../engine/lights";

const TOP = 1.3;

interface DeskOptions {
	width: number;
	wood: number;
	leather: number;
	brass: number;
	shade: number;
	light: number;
}

interface DeskApi {
	lamp: LightSwitch;
}

/** Writing desk with a green lamp and room for two. Tap the lamp to switch it. */
export const desk = defineObject<DeskOptions, DeskApi>((room, { x, y, z }, { width, wood, leather, brass, shade, light }) => {
	const { materials } = room;
	const timber = materials.matte(wood, { roughness: 0.55 });
	const metal = materials.matte(brass, { roughness: 0.55 });
	room.block([width, 0.14, 1.7], timber, [x, y + TOP - 0.07, z], { surface: "wood", corner: 0.02 });
	room.decor(materials.box(width - 0.5, 0.02, 1.2, 0.005), materials.matte(leather), [x, y + TOP + 0.005, z]);
	for (const side of [-1, 1]) {
		const middle = x + side * (width / 2 - 0.45);
		room.block([0.8, TOP - 0.14, 1.5], timber, [middle, y + (TOP - 0.14) / 2, z], { corner: 0.02 });
		for (const up of [0.28, 0.62, 0.96]) {
			room.decor(materials.box(0.66, 0.28, 0.05, 0.02), timber, [middle, y + up, z + 0.76]);
			room.decor(materials.box(0.2, 0.05, 0.06, 0.02), metal, [middle, y + up, z + 0.8]);
		}
	}

	const lampX = x;
	const back = z - 0.45;
	room.solid(materials.cylinder(0.2, 0.24, 0.07, 24), metal, [lampX, y + TOP + 0.035, back], { round: true });
	const stem = room.solid(materials.cylinder(0.03, 0.03, 0.8, 10), metal, [lampX, y + TOP + 0.45, back], { round: true });
	const glass = materials.glow(shade, 0.55);
	glass.color.set(shade);
	// Half a pipe, open below
	const hood = room.decor(new CylinderGeometry(0.2, 0.2, 0.95, 20, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2), glass, [lampX, y + TOP + 0.82, back + 0.08]);
	const strip = materials.glow(light, 2.4);
	room.decor(materials.box(0.8, 0.05, 0.1, 0.02), strip, [lampX, y + TOP + 0.81, back + 0.08], { castShadow: false });
	const lamp = new PointLight(light, 7, 6, 1.6);
	lamp.position.set(lampX, y + TOP + 0.7, back + 1.1);
	const power = room.lamp({ lights: [lamp], glows: [glass, strip] });

	room.slotRow([x - width / 2 + 0.65, y + TOP + 0.02, z], [x + width / 2 - 0.65, y + TOP + 0.02, z], 2);
	return {
		label: "house.library.objects.deskLamp",
		touch: [hood, stem],
		onTap: () => room.tapLamp(power),
		api: { lamp: power },
	};
});
