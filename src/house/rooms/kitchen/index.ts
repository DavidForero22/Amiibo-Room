import { defineRoom } from "../../engine/defineRoom";
import { place } from "../../engine/defineObject";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { faucet } from "../../objects/faucet";
import { pendantLamp } from "../../objects/pendantLamp";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { wallShelf } from "../../objects/wallShelf";
import { weather } from "../../objects/weather/weather";
import { achievements } from "./achievements";
import { ambience } from "./ambience";
import { backWindow } from "./backWindow";
import { counter } from "./counter";
import { fridge } from "./fridge";
import { fruit } from "./fruit";
import { kettle } from "./kettle";
import { microwave } from "./microwave";
import { mug } from "./mug";
import { table } from "./table";
import { toaster } from "./toaster";
import { wallClock } from "./wallClock";

const COLORS = {
	wall: 0x43594c,
	trim: 0x25302a,
	wood: 0x8a5a38,
	darkWood: 0x4b2f22,
	cabinet: 0x35645a,
	worktop: 0xd9c7a3,
	cream: 0xe6d3ab,
	red: 0xc8452c,
	mustard: 0xe8a03a,
	warmLight: 0xffc675,
};

const BEDROOM_DOOR_X = 6.55;
const LIVING_ROOM_DOOR_X = -8;
const GARAGE_DOOR_X = 8.85;
const WINDOW = { left: 0, right: 2.4, bottom: 3.05, top: 5.5 };
/** Height of the worktop. */
const TOP = 1.9;

/** Kitchen in the small hours: everything makes noise and nobody wants to wake the house. */
export default defineRoom({
	title: "house.kitchen.title",
	bounds: { left: -9.2, right: 10.05, back: -4, front: 5.6, height: 6.85 },
	background: 0x0a0d0c,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.14 },
	camera: {
		position: [0.9, 3.5, 14],
		target: [0.4, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 2.16,
		turn: 0.55,
		tilt: [1.12, 1.6],
	},
	stops: { livingRoom: -7.4, fridge: -5, sink: -0.6, table: 2.9, doors: 7.6 },
	firstStop: "sink",

	// Figures fill the furniture in this order
	objects: [
		place(weather, { isIndoors: true }),
		place(roomShell, {
			wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x1c2320, tiles: ["#a39474", "#38524a"],
			backOpenings: [WINDOW, doorOpening(BEDROOM_DOOR_X), doorOpening(LIVING_ROOM_DOOR_X), doorOpening(GARAGE_DOOR_X)],
		}),
		place(ambience, {}),

		place(counter, {
			at: [0, 0, -3.25], from: -4.3, to: 5.1, height: TOP, sink: { from: 0.45, to: 1.95 },
			cabinet: COLORS.cabinet, worktop: COLORS.worktop, knob: COLORS.mustard,
		}),
		place(wallShelf, {
			at: [-1.6, 3.65, -4], width: 2.5, boards: 2, perBoard: 2, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 8, label: "house.kitchen.objects.leftShelf",
		}),
		place(table, { at: [2.7, 0, 2.1], wood: COLORS.wood, check: "#c8452c" }),
		place(wallShelf, {
			at: [3.95, 5, -4], width: 2.2, boards: 1, perBoard: 2, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 11, label: "house.kitchen.objects.rightShelf",
		}),
		place(fridge, { at: [-5.6, 0, -3.2], color: COLORS.cream }),
		place(backWindow, { opening: WINDOW, frame: COLORS.cream, sill: COLORS.wood }),
		place(bench, { at: [-4.7, 0, 1.5], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(stool, { at: [6.3, 0, 0.5], legs: COLORS.darkWood, seat: COLORS.red }),
		place(stool, { at: [-2.3, 0, -1.2], legs: COLORS.darkWood, seat: COLORS.mustard }),

		place(toaster, { at: [-3.6, TOP, -3.15], color: COLORS.red }),
		place(faucet, { at: [1.2, TOP, -3.85], fall: 0.95, label: "house.kitchen.objects.faucet" }),
		place(kettle, { at: [2.6, TOP, -3.2], color: COLORS.mustard }),
		place(microwave, { at: [4.1, TOP, -3.2] }),
		place(pendantLamp, { at: [2.7, 5.35, 1.9], shade: COLORS.mustard, light: 0xffc98a, label: "house.kitchen.objects.pendant" }),
		place(wallClock, { at: [-3.6, 5.1, -3.95], rim: COLORS.red }),
		place(door, { at: [LIVING_ROOM_DOOR_X, 0, -4], side: "left", wood: COLORS.wood, leaf: 0xa9573a, light: 0xffa560 }),
		place(door, { at: [BEDROOM_DOOR_X, 0, -4], side: "up", wood: COLORS.wood, leaf: COLORS.cabinet, light: 0xff9a5c, isFestive: true }),
		place(door, { at: [GARAGE_DOOR_X, 0, -4], side: "right", wood: COLORS.wood, leaf: 0x4f6670, light: 0xffd7a0 }),

		place(fruit, { at: [4.55, 1.3, 1.8], kind: "orange" }),
		place(fruit, { at: [4.6, 1.3, 2.4], kind: "orange" }),
		place(fruit, { at: [4.35, 1.3, 2.1], kind: "apple" }),
		place(mug, { at: [0.75, 1.3, 2.1], color: 0x6fa8a0 }),
		place(decorations, {
			garlands: [[-9.1, -6.75], [5.3, 9.95]], edge: { from: -0.15, to: 2.55, y: 5.6, z: -3.72 },
			egg: [4.5, 2.96, -3.1], ghost: [5.1, 4.1, -3.4], bats: [[6.7, 5.8, 0.75, -0.2]],
		}),
		place(achievements, {}),
	],
});
