import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { duck } from "../../objects/duck";
import { faucet } from "../../objects/faucet";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { wallShelf } from "../../objects/wallShelf";
import { achievements } from "./achievements";
import { ambience } from "./ambience";
import { bathMat } from "./bathMat";
import { bathtub } from "./bathtub";
import { globeLamp } from "./globeLamp";
import { mirror } from "./mirror";
import { shower } from "./shower";
import { toilet } from "./toilet";
import { paperRoll } from "./paperRoll";
import { wallTiles } from "./wallTiles";
import { washbasin } from "./washbasin";

const COLORS = {
	wall: 0x35525a,
	trim: 0x1f3338,
	porcelain: 0xcfc7b6,
	wood: 0x8a5a38,
	darkWood: 0x4b2f22,
	brass: 0xc79a4b,
	coral: 0xc9573f,
	mustard: 0xe8a03a,
	warmLight: 0xffcf96,
};

const DOOR_X = -5;
const BASIN = { x: 0.5, height: 1.75 };

/** Bathroom with the lights low and the water still hot. */
export default defineRoom({
	title: "house.bathroom.title",
	bounds: { left: -6.4, right: 7.2, back: -4, front: 5.6, height: 6.85 },
	background: 0x0a0e10,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.16 },
	camera: {
		position: [0.4, 4, 14],
		target: [0.4, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.6,
		turn: 0.55,
		tilt: [1.05, 1.6],
	},
	stops: { door: -4.6, toilet: -2.3, basin: 0.5, bathtub: 4.4 },
	firstStop: "bathtub",

	// Figures fill the furniture in this order
	objects: [
		place(roomShell, {
			wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x1b272b, tiles: ["#a9b8a8", "#2b474c"],
			backOpenings: [doorOpening(DOOR_X)],
		}),
		place(wallTiles, { from: DOOR_X + 1.06, height: 3.1, color: "#6fa394", grout: "#34544f", border: COLORS.coral }),
		place(ambience, {}),

		place(bathtub, { at: [4.75, 0, -1.95], enamel: COLORS.porcelain, metal: COLORS.brass, ledge: 0x4f8478 }),
		place(shower, { at: [7.2, 4.75, -1.95], metal: COLORS.brass, fall: 3.4 }),
		place(wallShelf, {
			at: [4.75, 3.65, -4], width: 3.8, boards: 2, perBoard: 3, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 17, label: "house.bathroom.objects.bathShelf",
		}),
		place(washbasin, {
			at: [BASIN.x, 0, -3.25], width: 3.3, height: BASIN.height,
			cabinet: 0x2c5a5c, top: COLORS.porcelain, bowl: COLORS.porcelain, knob: COLORS.brass,
		}),
		place(wallShelf, {
			at: [-2.55, 3.65, -4], width: 2.5, boards: 2, perBoard: 2, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 20, label: "house.bathroom.objects.smallShelf",
		}),
		place(toilet, { at: [-2.55, 0, -4], porcelain: COLORS.porcelain, lid: COLORS.wood, metal: COLORS.brass }),
		place(bench, { at: [-4.5, 0, 1.6], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(bathMat, { at: [2.3, 0, 1.3], width: 3, color: COLORS.coral, stripe: COLORS.porcelain }),
		place(stool, { at: [-1.5, 0, 2.7], legs: COLORS.darkWood, seat: COLORS.mustard }),
		place(stool, { at: [-0.9, 0, 0.1], legs: COLORS.darkWood, seat: 0x3f8f86 }),

		place(faucet, { at: [BASIN.x, BASIN.height, -3.85], fall: 0.4, label: "house.bathroom.objects.faucet" }),
		place(mirror, { at: [BASIN.x, 4.35, -4], frame: COLORS.brass, light: COLORS.warmLight, litAt: 14 }),
		place(globeLamp, { at: [1.4, 5.8, 1.4], metal: COLORS.brass, light: 0xffdfb0 }),
		place(door, { at: [DOOR_X, 0, -4], side: "left", wood: COLORS.wood, leaf: 0x3c6d6c, light: 0xffb566, isFestive: true }),

		place(duck, { at: [4.6, 0.8, -1.6], color: COLORS.mustard, beak: COLORS.coral }),
		place(paperRoll, { at: [-3.75, 0.3, -2.9], paper: 0xe6dfd2, core: 0x8f6f55 }),
		place(paperRoll, { at: [-3.75, 0.8, -2.9], paper: 0xe6dfd2, core: 0x8f6f55 }),
		place(achievements, {}),
	],
});
