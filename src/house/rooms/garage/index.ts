import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { shelf } from "../../objects/shelf";
import { wallShelf } from "../../objects/wallShelf";
import { weather } from "../../objects/weather/weather";
import { ambience } from "./ambience";
import { car } from "./car/car";
import { headlights } from "./car/headlights";
import { hood } from "./car/hood";
import { hangingBulb } from "./hangingBulb";
import { radio } from "./radio";
import { shutter } from "./shutter";
import { toolboard } from "./toolboard";
import { trapdoor } from "./trapdoor";
import { tyres } from "./tyres";
import { workbench } from "./workbench";

const COLORS = {
	wall: 0x7a6248,
	trim: 0x2f2822,
	iron: 0x3a3f42,
	paint: 0x3f8f86,
	cream: 0xe6d9b8,
	chrome: 0xb9b8b2,
	wood: 0x9a6a40,
	darkWood: 0x4b2f22,
	red: 0xb8432e,
	mustard: 0xe8a03a,
	rubber: 0x1b1a1c,
	warmLight: 0xffc98a,
};

const DOOR_X = -7;
const SHUTTER = { left: -0.4, right: 5.2, bottom: 0, top: 4.3 };
/** The three pieces of the car go at the same point. */
const CAR_AT = [2.4, 0, -0.75] as const;
const BENCH = { x: -3.65, z: -3.2, top: 1.65 };

/** Garage with a single bulb: tools, oil and a little car that nearly starts. */
export default defineRoom({
	title: "house.garage.title",
	bounds: { left: -8.2, right: 8.4, back: -4, front: 5.6, height: 6.85 },
	background: 0x0d0b09,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.16 },
	camera: {
		position: [0.1, 3.8, 14],
		target: [0.1, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.88,
		turn: 0.55,
		tilt: [1.08, 1.6],
	},
	stops: { door: -6.4, bench: -3.65, laundry: -0.35, car: 2.4, shelf: 6.4 },
	firstStop: "car",

	// Figures fill the furniture in this order
	objects: [
		place(weather, { isIndoors: true }),
		place(roomShell, {
			wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x27221d, tiles: ["#7d7a72", "#76736b"],
			backOpenings: [doorOpening(DOOR_X), SHUTTER],
		}),
		place(ambience, {}),

		place(headlights, { at: CAR_AT, chrome: COLORS.chrome, light: 0xffe2a8 }),
		place(car, { at: CAR_AT, color: COLORS.paint, roof: COLORS.cream, chrome: COLORS.chrome, plate: "AMI 0024" }),
		place(hood, { at: CAR_AT, color: COLORS.paint, chrome: COLORS.chrome }),
		place(workbench, { at: [BENCH.x, 0, BENCH.z], width: 4.5, height: BENCH.top, wood: COLORS.wood, legs: COLORS.darkWood, drawers: COLORS.red }),
		place(wallShelf, {
			at: [BENCH.x, 5.05, -4], width: 4.2, boards: 1, perBoard: 4, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 27, strength: 0.7, label: "house.garage.objects.shelf",
		}),
		place(shelf, {
			at: [6.95, 0, -3.4], width: 2.6, boards: [0.22, 1.75, 3.28, 4.81], perBoard: 2,
			wood: COLORS.wood, backing: COLORS.iron, light: COLORS.warmLight, litAt: 31, strength: 0.5,
		}),
		place(bench, { at: [-5, 0, 1.8], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(tyres, { at: [6.5, 0, 0.9], rubber: COLORS.rubber, rim: COLORS.chrome, loose: [0.4, 2] }),
		place(stool, { at: [-1.7, 0, 1.6], legs: COLORS.darkWood, seat: COLORS.mustard }),
		place(stool, { at: [-2.6, 0, 3], legs: COLORS.darkWood, seat: COLORS.red }),

		place(toolboard, { at: [BENCH.x, 3.95, -4], board: COLORS.cream, handle: COLORS.red }),
		place(radio, { at: [BENCH.x + 1.6, BENCH.top, BENCH.z], color: COLORS.mustard, light: 0xffd27a, stations: ["surf", "bossa", "disco"] }),
		place(shutter, { opening: SHUTTER, color: 0x8f9a98, frame: COLORS.iron }),
		place(hangingBulb, { at: [-0.7, 5, 1.7], light: 0xffd7a0 }),
		place(door, { at: [DOOR_X, 0, -4], side: "left", wood: COLORS.wood, leaf: 0x35645a, light: 0xffc675, isFestive: true }),
		place(trapdoor, { at: [-0.35, 0, -1.6], side: "down", wood: COLORS.wood, leaf: 0x3d5a78, light: 0xdfe9ff }),
		place(decorations, {
			garlands: [[-8.1, -5.9], [-0.2, 5.5]], egg: [-5.55, 1.66, -3.1], ghost: [0.8, 5, -3.4], bats: [[3.2, 5.6, 0.8, -0.15]],
		}),
	],
});
