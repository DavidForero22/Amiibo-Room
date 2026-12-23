import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { ExtrudeGeometry, MeshPhysicalMaterial, Shape, TorusGeometry } from "three";
import { defineObject } from "../../../engine/defineObject";
import { randomBetween } from "../../../engine/math";
import { CAR } from "./carShape";
import { headlights } from "./headlights";

const TYRE = { radius: 0.5, width: 0.36 };

interface CarOptions {
	color: number;
	roof: number;
	chrome: number;
	plate: string;
}

/** Small old car, with room for two on its roof. Tap it to sound the horn, which makes whoever is on it jump. */
export const car = defineObject<CarOptions>((room, at, { color, roof, chrome, plate }) => {
	const { materials, sound } = room;
	const { x, y, z } = at;
	const { width, reach, bottom, waist, cabin, hood } = CAR;
	const paint = materials.plastic(color);
	const steel = materials.plastic(chrome, { metalness: 0.6 });
	const black = materials.matte(0x17161a);

	// Body: the back up to the hood, and a wing on each side of the engine
	const tail = hood.back + reach;
	const body = room.block([width, waist - bottom, tail], paint, [x, y + (waist + bottom) / 2, z - reach + tail / 2], { corner: 0.14 });
	const wing = (width - hood.width) / 2;
	const wings = [-1, 1].map((side) =>
		room.block([wing, waist - bottom - 0.02, reach - hood.back + 0.1], paint, [
			x + side * (width - wing) / 2, y + (waist + bottom) / 2, z + (reach + hood.back) / 2 - 0.05,
		], { corner: 0.14 })
	);
	const nose = room.block([hood.width + 0.1, waist - bottom - 0.12, 0.16], paint, [x, y + (waist + bottom) / 2 - 0.06, z + reach - 0.1], { corner: 0.05 });

	// The engine, under the hood
	const bay = z + (hood.back + hood.front) / 2;
	room.decor(materials.box(hood.width, 0.1, 1.6, 0.02), black, [x, y + 0.6, bay]);
	room.decor(materials.box(0.8, 0.4, 0.8, 0.02), steel, [x, y + 0.82, bay]);
	room.decor(materials.cylinder(0.28, 0.28, 0.14, 24), materials.plastic(0xc8452c), [x, y + 1.08, bay]);
	room.decor(materials.box(0.4, 0.32, 0.5, 0.02), black, [x + 0.68, y + 0.8, bay - 0.2]);
	for (const across of [-0.3, -0.1, 0.1, 0.3]) {
		room.decor(materials.cylinder(0.03, 0.03, 0.2, 8), materials.plastic(0xe8a03a), [x + across, y + 1.05, bay + 0.32]);
	}

	// Cabin: one piece of dark glass between the pillars, and the roof on it
	const tall = CAR.roof - waist;
	const profile = new Shape().moveTo(cabin.back, 0).lineTo(cabin.front, 0).lineTo(cabin.front - 0.6, tall).lineTo(cabin.back + 0.35, tall);
	const across = (wide: number) => new ExtrudeGeometry(profile, { depth: wide, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(wide / 2, 0, 0);
	const glass = room.decor(across(cabin.width - 0.1), new MeshPhysicalMaterial({ color: 0x1c2a33, roughness: 0.12, clearcoat: 1 }), [x, y + waist, z]);
	const lean = Math.atan2(0.6, tall);
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.12, Math.hypot(0.6, tall), 0.12, 0.02), paint, [
			x + side * (cabin.width / 2 - 0.05), y + waist + tall / 2, z + cabin.front - 0.3,
		], { rotation: [-lean, 0, 0] });
		room.decor(materials.box(0.1, tall, 0.14, 0.02), paint, [x + side * (cabin.width / 2 - 0.03), y + waist + tall / 2, z - 0.85]);
		room.decor(materials.cylinder(0.015, 0.015, 0.75, 6), black, [x + side * 0.42 - 0.2, y + waist + 0.3, z + cabin.front - 0.09], { rotation: [-lean, 0, 1.15] });
		room.decor(materials.box(0.2, 0.16, 0.08, 0.02), steel, [x + side * (width / 2 + 0.06), y + waist + 0.12, z + cabin.front - 0.05]);
	}
	const long = cabin.front - cabin.back - 0.75;
	const middle = z + (cabin.back + cabin.front) / 2 - 0.12;
	const top = room.block([cabin.width + 0.06, 0.14, long], materials.plastic(roof), [x, y + CAR.roof, middle], { surface: "metal", corner: 0.06 });
	room.collider(ColliderDesc.cuboid(cabin.width / 2, tall / 2, (cabin.front - cabin.back) / 2 - 0.2), [x, y + waist + tall / 2, middle]);
	room.slotRow([x - 0.58, y + CAR.roof + 0.08, middle], [x + 0.58, y + CAR.roof + 0.08, middle], 2);

	// Front: grille, bumper and plate
	const face = z + reach;
	for (let i = 0; i < 5; i++) {
		room.decor(materials.box(1.05, 0.04, 0.05, 0.01), steel, [x, y + 0.74 + i * 0.09, face]);
	}
	room.block([width + 0.1, 0.17, 0.2], steel, [x, y + 0.5, face + 0.05], { corner: 0.02 });
	const sign = materials.paint(160, 44, (context) => {
		context.fillStyle = "#efe6d0";
		context.fillRect(0, 0, 160, 44);
		context.fillStyle = "#23282d";
		context.font = 'bold 32px "Atkinson Hyperlegible", sans-serif';
		context.textAlign = "center";
		context.fillText(plate, 80, 34, 144);
	});
	room.decor(materials.box(0.72, 0.2, 0.03, 0.005), materials.keep(new MeshPhysicalMaterial({ map: sign, roughness: 0.6 })), [x, y + 0.5, face + 0.17], { castShadow: false });

	for (const side of [-1, 1]) {
		for (const along of [-1.5, 1.45]) {
			const wheel = [x + side * (width / 2 - 0.12), y + TYRE.radius, z + along] as const;
			const turned = { rotation: [0, 0, Math.PI / 2] } as const;
			room.decor(materials.cylinder(TYRE.radius, TYRE.radius, TYRE.width, 28), black, wheel, turned);
			room.decor(materials.cylinder(0.24, 0.24, TYRE.width + 0.03, 20), steel, wheel, turned);
			room.decor(new TorusGeometry(TYRE.radius + 0.05, 0.05, 6, 20, Math.PI), paint, [x + side * (width / 2 + 0.01), wheel[1], wheel[2]], { rotation: [0, Math.PI / 2, 0] });
		}
	}

	return {
		label: "house.garage.objects.car",
		touch: [body, ...wings, nose, glass, top],
		onTap: () => {
			sound.horn();
			room.get(headlights).flash();
			for (const item of room.items) {
				const { x: across, y: up, z: along } = item.position;
				const isOnCar = Math.abs(across - x) < width / 2 && Math.abs(along - z) < reach && up > y + 1;
				if (!isOnCar || item.isGuided) continue;
				item.body.applyImpulse({ x: 0, y: item.body.mass() * randomBetween(2.2, 3.4), z: 0 }, true);
			}
		},
	};
});
