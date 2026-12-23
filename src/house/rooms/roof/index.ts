import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door } from "../../objects/door";
import { bench, stool } from "../../objects/seats";
import { steps } from "../../objects/steps";
import { openAir } from "../../objects/weather/openAir";
import { rain } from "../../objects/weather/rain";
import { skyline } from "../../objects/weather/skyline";
import { snow } from "../../objects/weather/snow";
import { weather } from "../../objects/weather/weather";
import { achievements } from "./achievements";
import { antenna } from "./antenna";
import { chimney } from "./chimney";
import { fireworks } from "./fireworks";
import { stringLights } from "./stringLights";
import { telescope } from "./telescope";
import { terrace } from "./terrace";
import { weathervane } from "./weathervane";

const COLORS = {
	wall: 0x6d3a3c,
	coping: 0xb8a68c,
	roof: 0x2b2230,
	wood: 0x9a6a40,
	darkWood: 0x4b2f22,
	iron: 0x2d2a30,
	steel: 0x8a8f98,
	brass: 0xd9a441,
	cream: 0xe6d3ab,
	red: 0xc8452c,
	teal: 0x2f7a70,
	mustard: 0xe8a03a,
	warmLight: 0xffd09a,
};

const DOOR_X = 5.6;
/** How far down the street is. */
const STREET = 24;
const OPEN_AIR = { left: -16, right: 16, back: -16, front: 10, height: 13 };
const FLOOR = { left: -7.8, right: 7.6, back: -4, front: 15.6 };

/** Where snow lies: the low walls, the hut and the chimney. What figures stand on is swept. */
const SNOW_LAYERS = [
	{ at: [-2.15, 1.16, -4.2], size: [12.2, 0.1, 0.5] },
	{ at: [-8, 1.16, 0.8], size: [0.5, 0.1, 9.7] },
	{ at: [7.8, 1.16, 0.8], size: [0.5, 0.1, 9.7] },
	{ at: [DOOR_X, 5.24, -5.7], size: [3.95, 0.14, 4.45] },
	{ at: [-6.2, 3.21, -2.7], size: [1.45, 0.1, 1.15] },
] as const;

/** On top of the house, with the whole collection and the whole city. It follows the time and the weather. */
export default defineRoom({
	title: "house.roof.title",
	bounds: { left: -7.8, right: 7.6, back: -4, front: 5.6, height: 10, drop: STREET },
	background: 0x0b0f1e,
	look: { exposure: 1.2, bloom: 0.4, occlusion: 2, reflections: 0.14 },
	camera: {
		position: [0, 4.2, 14.4],
		target: [0, 2.9, -1],
		fieldOfView: 36,
		fitsAt: 1.72,
		turn: 0.55,
		tilt: [1.1, 1.62],
	},
	stops: { chimney: -5.6, steps: -1.6, telescope: 2.4, door: 5 },
	firstStop: "steps",

	// Figures fill the furniture in this order
	objects: [
		// First: the rest take the light from it
		place(weather, {}),
		place(openAir, { at: [-2, 4.6, 6] }),
		place(skyline, { at: [0, -STREET, 0], height: 140 }),
		place(rain, { area: OPEN_AIR }),
		place(snow, { area: OPEN_AIR, layers: SNOW_LAYERS, ground: FLOOR }),
		place(terrace, { wall: COLORS.wall, coping: COLORS.coping, roof: COLORS.roof, door: DOOR_X }),

		place(steps, { at: [-1.4, 0, -3.7], width: 6, perStep: 5, wood: COLORS.wood, legs: COLORS.darkWood }),
		place(bench, { at: [-5.2, 0, 1.5], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(bench, { at: [5.4, 0, 1.2], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(stool, { at: [-2.4, 0, 2.3], legs: COLORS.darkWood, seat: COLORS.mustard }),
		place(stool, { at: [-0.7, 0, 1.6], legs: COLORS.darkWood, seat: COLORS.teal }),
		place(stool, { at: [1, 0, 2.3], legs: COLORS.darkWood, seat: COLORS.red }),

		place(telescope, { at: [2.9, 0, -0.9], tube: COLORS.cream, brass: COLORS.brass, legs: COLORS.darkWood }),
		place(chimney, { at: [-6.2, 0, -2.7], brick: 0x9a4f38, cap: COLORS.coping }),
		place(antenna, { at: [2.6, 0, -3.5], metal: COLORS.steel, height: 5.4 }),
		place(weathervane, { at: [DOOR_X - 1.2, 5.18, -4.4], iron: COLORS.iron, gold: COLORS.brass }),
		place(fireworks, { at: [6.8, 0, 3], box: COLORS.wood, paper: COLORS.red }),
		place(stringLights, { from: [-7.6, 5.6, -3.4], to: [3.7, 5.6, -3.4], bulbs: 14, light: COLORS.warmLight, pole: COLORS.iron }),
		place(door, { at: [DOOR_X, 0, -4], side: "down", wood: COLORS.wood, leaf: 0x7a5a38, light: 0xffc675 }),
		place(achievements, {}),
	],
});
