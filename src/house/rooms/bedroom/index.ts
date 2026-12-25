import { defineRoom } from "../../engine/defineRoom";
import { place } from "../../engine/defineObject";
import { blindWindow } from "../../objects/blindWindow";
import { coffeeTable } from "../../objects/coffeeTable";
import { cushion } from "../../objects/cushion";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { floorLamp } from "../../objects/floorLamp";
import { neonSign } from "../../objects/neonSign";
import { roomShell } from "../../objects/roomShell";
import { shelf } from "../../objects/shelf";
import { sodaCan } from "../../objects/sodaCan";
import { weather } from "../../objects/weather/weather";
import { achievements } from "./achievements";
import { ambience } from "./ambience";
import { GAMEPAD_TUBES } from "./gamepadTubes";
import { telescope } from "./telescope";

const COLORS = {
	wall: 0x5b2f33,
	trim: 0x3a1d20,
	dark: 0x2d2023,
	walnut: 0x7b4a30,
	cream: 0xcab79a,
	red: 0xc8452c,
	mustard: 0xe8a03a,
	teal: 0x1f7a70,
	warmLight: 0xffb566,
};

const LIBRARY_DOOR_X = -6.85;
const KITCHEN_DOOR_X = 6.6;
const BATHROOM_DOOR_X = 8.85;
const WINDOW = { from: -2.7, to: 1.7, bottom: 1.5, top: 4.7 };
/** The blind is up from the back to here, for the telescope. */
const RAISED_TO = -0.5;

/** Midnight bedroom: where the house starts. x goes right, y up, z towards you. */
export default defineRoom({
	title: "house.bedroom.title",
	bounds: { left: -8.4, right: 10.05, back: -4, front: 5.6, height: 6.85 },
	background: 0x0d0a0c,
	look: { exposure: 1.25, bloom: 0.42, occlusion: 2.2, reflections: 0.12 },
	camera: {
		position: [1.2, 3.5, 14],
		target: [0.8, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 2.08,
		turn: 0.55,
		tilt: [1.12, 1.6],
	},
	stops: { telescope: -6.6, shelf: -2.2, neon: 2.9, doors: 7.7 },
	firstStop: "shelf",

	// Figures fill the furniture in this order
	objects: [
		place(weather, { isIndoors: true }),
		place(roomShell, { wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x281517, opening: WINDOW, backOpenings: [doorOpening(LIBRARY_DOOR_X), doorOpening(KITCHEN_DOOR_X), doorOpening(BATHROOM_DOOR_X)] }),
		place(ambience, {}),

		place(shelf, {
			at: [-2.55, 0, -3.4], width: 5.1, boards: [0.22, 1.86, 3.5, 5.14], perBoard: 4,
			wood: COLORS.walnut, backing: COLORS.dark, light: COLORS.warmLight, litAt: 1,
		}),
		place(shelf, {
			at: [3.1, 0, -3.4], width: 3.9, boards: [0.22, 1.86, 3.5], perBoard: 3,
			wood: COLORS.walnut, backing: COLORS.dark, light: COLORS.warmLight, litAt: 5, strength: 0.6,
		}),
		place(neonSign, {
			at: [3.1, 5.15, -3.9], tubes: GAMEPAD_TUBES, width: 3.4, height: 1.6, light: 0xff4b2e, litAt: 3, isFestive: true,
			label: "house.bedroom.objects.neon",
		}),
		place(door, { at: [LIBRARY_DOOR_X, 0, -4], side: "left", wood: COLORS.walnut, leaf: 0x3d5a44, light: 0xffc98a }),
		place(door, { at: [KITCHEN_DOOR_X, 0, -4], side: "down", wood: COLORS.walnut, leaf: 0x7a4540, light: COLORS.warmLight, isFestive: true }),
		place(door, { at: [BATHROOM_DOOR_X, 0, -4], side: "right", wood: COLORS.walnut, leaf: 0x3c6d6c, light: 0xbfe6dc }),
		place(floorLamp, { at: [9.3, 0, 0.4], pole: COLORS.dark, shade: 0xe9c99a, light: 0xffa84d }),
		place(coffeeTable, { at: [-0.9, 0, 2], top: COLORS.walnut, legs: COLORS.dark, rug: ["#c8452c", "#e8a03a", "#1f5b57", "#e9d6b0", "#c8452c"] }),
		place(blindWindow, { opening: WINDOW, raisedTo: RAISED_TO, frame: COLORS.cream, sill: COLORS.walnut }),
		place(telescope, { at: [-6.95, 0, -1.3], towards: [-1, 0.42, -0.1], tube: COLORS.cream, brass: 0xd9a441, legs: 0x4b2f22 }),

		place(cushion, { at: [2.6, 0.4, 1.9], color: COLORS.mustard }),
		place(cushion, { at: [3.6, 0.4, 2.9], color: COLORS.teal }),
		place(cushion, { at: [-4.4, 0.4, 2], color: COLORS.red }),
		place(sodaCan, { at: [-0.9, 1.1, 3.2], color: 0xd9382a }),
		place(decorations, {
			garlands: [[-8.3, -5.4], [0.4, 5.4], [5.4, 10]], edge: { from: -5.05, to: -0.05, y: 5.1, z: -2.76 },
			egg: [1.55, 3.57, -3.35], ghost: [0.62, 4.35, -3.3], bats: [[7.7, 5.75, 0.8, 0.2], [5.75, 5.3, 0.6, -0.2]],
		}),
		place(achievements, {}),
	],
});
