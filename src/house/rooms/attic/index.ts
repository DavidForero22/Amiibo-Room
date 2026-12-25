import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { pendantLamp } from "../../objects/pendantLamp";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { shelf } from "../../objects/shelf";
import { wallShelf } from "../../objects/wallShelf";
import { weather } from "../../objects/weather/weather";
import { ambience } from "./ambience";
import { boxes } from "./boxes";
import { cobweb } from "./cobweb";
import { musicBox } from "./musicBox";
import { rafters } from "./rafters";
import { roundWindow } from "./roundWindow";
import { train } from "./train";
import { trunk } from "./trunk";

const COLORS = {
	wall: 0x6a5344,
	trim: 0x33241c,
	wood: 0x8a5e3c,
	darkWood: 0x4b2f22,
	dark: 0x2a2322,
	cardboard: 0xa97c4e,
	tape: 0xcdb58a,
	brass: 0xd9a441,
	red: 0xb8432e,
	teal: 0x2f7a70,
	mustard: 0xe8a03a,
	warmLight: 0xffc58a,
};

const LIBRARY_DOOR_X = -5.7;
const ROOF_DOOR_X = 5.7;
const WINDOW = [0.75, 4.7] as const;

/** Attic under the rain, where the things of the whole house end up. */
export default defineRoom({
	title: "house.attic.title",
	bounds: { left: -7.6, right: 7.6, back: -4, front: 5.6, height: 6.85 },
	background: 0x0c0a0c,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.12 },
	camera: {
		position: [0, 3.9, 14],
		target: [0, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.74,
		turn: 0.55,
		tilt: [1.06, 1.6],
	},
	stops: { library: -5, shelf: -2.7, trunk: 0.8, boxes: 3.2, roof: 5 },
	firstStop: "trunk",

	// Figures fill the furniture in this order
	objects: [
		place(weather, { isIndoors: true }),
		place(roomShell, { wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x2a201b, backOpenings: [doorOpening(LIBRARY_DOOR_X), doorOpening(ROOF_DOOR_X)] }),
		place(rafters, { wood: COLORS.darkWood, boards: 0x4a382e }),
		place(roundWindow, { at: [...WINDOW, -4], radius: 1.1, frame: COLORS.darkWood }),
		place(ambience, { window: WINDOW }),

		place(shelf, {
			at: [-2.75, 0, -3.4], width: 3.5, boards: [0.22, 1.86, 3.5, 5.14], perBoard: 3,
			wood: COLORS.wood, backing: COLORS.dark, light: COLORS.warmLight, litAt: 209, strength: 0.65,
		}),
		place(boxes, {
			at: [3.15, 0, -3], cardboard: COLORS.cardboard, tape: COLORS.tape,
			pile: [
				{ at: [-0.5, 0, 0], size: [1.4, 1.05, 1.3], turn: 0.06, isFree: true },
				{ at: [0.75, 0, -0.2], size: [1.1, 0.8, 1.1], turn: -0.08 },
				{ at: [0.78, 0.8, -0.2], size: [1.05, 0.75, 1.05], turn: 0.1, isFree: true },
				{ at: [0.95, 0, 1.15], size: [1.1, 0.7, 1.05], turn: 0.14, isFree: true },
			],
		}),
		place(wallShelf, {
			at: [3.2, 3.3, -4], width: 2.7, boards: 2, perBoard: 2, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 213, strength: 0.7, label: "house.attic.objects.shelf",
		}),
		place(bench, { at: [-5.2, 0, 1.2], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(stool, { at: [2.6, 0, 0.2], legs: COLORS.darkWood, seat: COLORS.teal }),
		place(stool, { at: [-2.6, 0, 0.4], legs: COLORS.darkWood, seat: COLORS.mustard }),

		place(trunk, { at: [0.75, 0, -3.1], color: 0x3f5f5a, wood: COLORS.wood, brass: COLORS.brass }),
		place(musicBox, { at: [5.9, 0, 0.6], legs: COLORS.darkWood, wood: COLORS.red, lining: COLORS.dark, dress: 0xd8728a }),
		place(train, {
			at: [0.5, 0, 2.6], straight: 2.1, radius: 1.35, engine: COLORS.red, wagons: [COLORS.teal, COLORS.mustard],
			rail: 0x8a8580, sleeper: COLORS.darkWood,
		}),
		place(cobweb, { at: [4.9, 6.8, -3.9], size: 1.5, drop: 1.5 }),
		place(pendantLamp, { at: [-0.6, 5, 1.6], shade: COLORS.red, light: 0xffcf9a, strength: 0.9, label: "house.attic.objects.lamp" }),
		place(door, { at: [LIBRARY_DOOR_X, 0, -4], side: "down", wood: COLORS.wood, leaf: 0x3d5a44, light: 0xffc98a }),
		place(door, { at: [ROOF_DOOR_X, 0, -4], side: "up", wood: COLORS.wood, leaf: 0x3a4f7a, light: 0x9fc0ff, isFestive: true }),
		place(decorations, {
			garlands: [[-0.85, 2.05]], edge: { from: -4.45, to: -1.05, y: 5.1, z: -2.76 }, webs: [],
			egg: [3.2, 3.38, -3.45], ghost: [-0.45, 3.1, -3.3], bats: [[0.7, 6.3, 0.55, 0.15]],
		}),
	],
});
