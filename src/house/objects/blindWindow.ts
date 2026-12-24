import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { BoxGeometry, PlaneGeometry, SpotLight } from "three";
import { defineObject } from "../engine/defineObject";
import type { Triple } from "../engine/math";
import type { Opening } from "./roomShell";
import { followDaylight } from "./weather/daylight";
import { skyGlass } from "./weather/skyGlass";

const SLAT_GAP = 0.185;

interface BlindWindowOptions {
	/** The same hole given to the room shell. */
	opening: Opening;
	frame: number;
	sill: number;
	/** The blind is up as far as here, from the back of the room, and that part of the window is open. */
	raisedTo?: number;
}

/**
 * Window on the left wall: blinds, the city and the light that comes through
 * them, from a street lamp or from the sun. That light is the room's only one with shadows.
 */
export const blindWindow = defineObject<BlindWindowOptions>((room, _at, { opening, frame, sill, raisedTo = opening.from }) => {
	const { left } = room.definition.bounds;
	const { from, to, bottom, top } = opening;
	const { materials } = room;
	const width = to - from;
	const height = top - bottom;
	const middle = { y: (bottom + top) / 2, z: (from + to) / 2 };
	const wood = materials.matte(frame);

	room.block([1, 0.14, width + 0.4], materials.matte(sill, { roughness: 0.55 }), [left + 0.2, bottom, middle.z], {
		surface: "wood",
	});
	const isOpen = raisedTo > from;
	// Whatever looks out of the open part needs its sill
	const slot = (z: number): Triple => [left + 0.25, bottom + 0.08, z];
	if (isOpen) room.slotRow(slot((raisedTo + to) / 2), slot((raisedTo + to) / 2), 1);
	else room.slotRow(slot(from + 0.9), slot(to - 0.8), 2);

	room.decor(materials.box(0.1, height, 0.12, 0.02), wood, [left - 0.2, middle.y, middle.z]);
	const slat = (y: number, start: number, end: number, tilt: number) =>
		room.decor(new BoxGeometry(0.24, 0.025, end - start), wood, [left - 0.06, y, (start + end) / 2], { rotation: [0, 0, tilt] });
	for (let y = top - 0.12; y > bottom + 0.6; y -= SLAT_GAP) slat(y, raisedTo + (isOpen ? 0.06 : 0), to, -0.5);
	if (isOpen) for (let i = 0; i < 9; i++) slat(top - 0.08 - i * 0.045, from, raisedTo - 0.06, 0);
	room.collider(ColliderDesc.cuboid(0.05, height / 2, width / 2), [left - 0.2, middle.y, middle.z]);

	room.decor(new PlaneGeometry(11, 8), skyGlass(room, 11 / 8), [left - 2.3, 3.4, middle.z - 1], {
		rotation: [0, Math.PI / 2, 0], castShadow: false, receiveShadow: false, moves: true,
	});

	const street = room.ambientLight(new SpotLight(0xff9a45, 520, 30, 0.42, 0.35, 1.6));
	followDaylight(room, street, 700);
	street.position.set(left - 7.2, 7.4, middle.z - 0.9);
	street.target.position.set(-1, 0.4, 0.4);
	street.castShadow = true;
	street.shadow.bias = -0.0003;
	street.shadow.normalBias = 0.02;
	street.shadow.camera.near = 5;
	room.scene.add(street.target);
	room.shadowLight = street;

	return {};
});
