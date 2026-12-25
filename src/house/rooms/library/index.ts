import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { pendantLamp } from "../../objects/pendantLamp";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { shelf } from "../../objects/shelf";
import { achievements } from "./achievements";
import { ambience } from "./ambience";
import { desk } from "./desk";
import { globe } from "./globe";
import { ladder } from "./ladder";
import { redBook, secretBookcase, secretOpening } from "./secretBookcase";

const COLORS = {
	wall: 0x3a4a3c,
	trim: 0x2a1c14,
	mahogany: 0x6b3a26,
	darkWood: 0x3f241a,
	leather: 0x2f5a44,
	brass: 0xd9a441,
	red: 0x6e2a20,
	warmLight: 0xffc98a,
};
/** Leather and cloth, dark so that figures stand out in front. */
const BOOKS = [0x5a2a24, 0x2f4a40, 0x2c3f58, 0x6a4a2a, 0x4a3048, 0x7a6038, 0x3a3430];

const ATTIC_DOOR_X = -7.3;
const SECRET_X = -4.7;
const BEDROOM_DOOR_X = 7.3;
const CASE = { x: 0.55, width: 6.6, boards: [0.22, 1.86, 3.5, 5.14] };

/** Library by lamplight. One of its books is not for reading. */
export default defineRoom({
	title: "house.library.title",
	bounds: { left: -8.5, right: 8.5, back: -4, front: 5.6, height: 6.85 },
	background: 0x0b0d0a,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.13 },
	camera: {
		position: [0, 3.8, 14],
		target: [0, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.92,
		turn: 0.55,
		tilt: [1.08, 1.6],
	},
	stops: { attic: -6.6, desk: -4.4, books: 0.5, globe: 4.6, door: 6.6 },
	firstStop: "books",

	// Figures fill the furniture in this order
	objects: [
		place(roomShell, {
			wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x1c1a15,
			backOpenings: [doorOpening(ATTIC_DOOR_X), secretOpening(SECRET_X), doorOpening(BEDROOM_DOOR_X)],
		}),
		place(ambience, {}),

		place(shelf, {
			at: [CASE.x, 0, -3.4], width: CASE.width, boards: CASE.boards, perBoard: 5, books: BOOKS,
			wood: COLORS.mahogany, backing: COLORS.darkWood, light: COLORS.warmLight, litAt: 134, strength: 0.7,
		}),
		place(desk, {
			at: [-4.6, 0, 1.2], width: 3.8, wood: COLORS.mahogany, leather: COLORS.leather, brass: COLORS.brass, shade: 0x2f9a62, light: 0xffe0ac,
		}),
		place(bench, { at: [3.9, 0, 1.9], width: 3.1, wood: COLORS.darkWood, seat: COLORS.mahogany }),
		place(stool, { at: [0.2, 0, 2], legs: COLORS.darkWood, seat: COLORS.leather }),

		place(secretBookcase, { at: [SECRET_X, 0, -4], side: "left", wood: COLORS.mahogany, books: BOOKS, light: 0xff2a1a }),
		place(redBook, { side: "left", color: COLORS.red }),
		place(ladder, { at: [0, 0, -2.7], height: 5.3, from: CASE.x - 2.6, to: CASE.x + 2.6, wood: COLORS.mahogany, metal: COLORS.brass }),
		place(globe, { at: [5, 0, -2.9], wood: COLORS.darkWood, brass: COLORS.brass }),
		place(pendantLamp, { at: [0.9, 5.3, 1.9], shade: 0x2f7a55, light: 0xffd29a, strength: 0.95, label: "house.library.objects.lamp" }),
		place(door, { at: [ATTIC_DOOR_X, 0, -4], side: "up", wood: COLORS.mahogany, leaf: 0x7a5a38, light: 0xffc675 }),
		place(door, { at: [BEDROOM_DOOR_X, 0, -4], side: "right", wood: COLORS.mahogany, leaf: 0x7a4540, light: 0xffb566, isFestive: true }),
		place(decorations, {
			garlands: [[-8.4, -2.95], [4.05, 8.4]], edge: { from: -6.4, to: -2.8, y: 1.24, z: 2.08 },
			egg: [-3.95, 1.31, 1.65], ghost: [5.7, 4.6, -3.3], bats: [[-5.9, 5.7, 0.7, 0.2]],
		}),
		place(achievements, {}),
	],
});
