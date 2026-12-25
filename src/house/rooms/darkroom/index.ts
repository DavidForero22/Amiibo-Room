import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { shelf } from "../../objects/shelf";
import { wallShelf } from "../../objects/wallShelf";
import { counter } from "./counter";
import { enlarger } from "./enlarger";
import { lights } from "./lights";
import { photoLine } from "./photoLine";
import { trays } from "./trays";

const COLORS = {
	wall: 0x5a4440,
	trim: 0x241918,
	wood: 0x7a5038,
	darkWood: 0x3f2820,
	dark: 0x241d1e,
	slate: 0x3a3a40,
	cream: 0xd8ccb4,
	teal: 0x3f8f86,
	mustard: 0xe8a03a,
	red: 0xb8432e,
	whiteLight: 0xffe6cc,
};

const DOOR_X = 4.1;
const COUNTER = { x: 0.35, z: -3.15, top: 1.35 };

/** Darkroom behind the library, where the photos of the collection come out. */
export default defineRoom({
	title: "house.darkroom.title",
	bounds: { left: -5.8, right: 5.4, back: -4, front: 5.4, height: 6.85 },
	background: 0x0d0505,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.14 },
	camera: {
		position: [-0.2, 3.9, 13.6],
		target: [-0.2, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.42,
		turn: 0.5,
		tilt: [1.06, 1.6],
	},
	stops: { shelf: -3.8, trays: 0.3, door: 3.4 },
	firstStop: "trays",

	// Figures fill the furniture in this order
	objects: [
		place(roomShell, { wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x1a1211, tiles: ["#5c4c48", "#4c3e3b"], backOpenings: [doorOpening(DOOR_X)] }),
		// First, so that the trays can put the white one out
		place(lights, { at: [-0.4, 5.6, 1.8], red: 0xff5a3c, white: COLORS.whiteLight }),

		place(shelf, {
			at: [-4, 0, -3.4], width: 3.3, boards: [0.22, 1.86, 3.5, 5.14], perBoard: 3,
			wood: COLORS.wood, backing: COLORS.dark, light: COLORS.whiteLight, litAt: 165, strength: 0.55,
		}),
		place(counter, {
			at: [COUNTER.x, 0, COUNTER.z], width: 4.9, height: COUNTER.top, depth: 1.5, wood: COLORS.wood, top: COLORS.slate,
			bottles: [0x6a3a20, 0x3f5a48, 0xc8b890],
		}),
		place(wallShelf, {
			at: [COUNTER.x, 4.85, -4], width: 4.5, boards: 1, perBoard: 4, wood: COLORS.wood, light: COLORS.whiteLight,
			litAt: 165, strength: 0.55, label: "house.darkroom.objects.shelf",
		}),
		place(bench, { at: [-3.4, 0, 1.4], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(bench, { at: [2.6, 0, 1.7], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(stool, { at: [-0.4, 0, 2.3], legs: COLORS.darkWood, seat: COLORS.mustard }),
		place(stool, { at: [-0.4, 0, 0.3], legs: COLORS.darkWood, seat: COLORS.teal }),

		place(photoLine, { at: [COUNTER.x + 0.5, 4.3, -3.2], width: 3.9, count: 4, peg: COLORS.mustard }),
		place(trays, { at: [COUNTER.x + 0.62, COUNTER.top, COUNTER.z + 0.1], gap: 1.22, colors: [COLORS.red, COLORS.cream, COLORS.teal], liquid: 0x8a7a78 }),
		place(enlarger, { at: [COUNTER.x - 1.85, COUNTER.top, COUNTER.z], body: COLORS.dark, metal: 0xb9b4aa, light: 0xffe0b0 }),
		place(door, { at: [DOOR_X, 0, -4], side: "right", wood: COLORS.wood, leaf: 0x3d5a44, light: 0xffc98a, isFestive: true }),
	],
});
