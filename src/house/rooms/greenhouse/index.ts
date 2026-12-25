import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { steps } from "../../objects/steps";
import { wallShelf } from "../../objects/wallShelf";
import { weather } from "../../objects/weather/weather";
import { achievements } from "./achievements";
import { bigPlant } from "./bigPlant";
import { ceilingFan } from "./ceilingFan";
import { fireflyJar } from "./fireflyJar";
import { flowerPot } from "./flowerPot";
import { glazing } from "./glazing";
import { hangingPlants } from "./hangingPlants";
import { moonlight } from "./moonlight";
import { planter } from "./planter";
import { wateringCan } from "./wateringCan";

const COLORS = {
	wall: 0x5d7468,
	trim: 0x2c4038,
	frame: 0xb9c4b4,
	wood: 0x9a6a40,
	darkWood: 0x4b2f22,
	clay: 0xa9583a,
	leaf: 0x4f8a4a,
	darkLeaf: 0x2f6a4c,
	mustard: 0xe8a03a,
	pink: 0xd8728a,
	warmLight: 0xffd29a,
};

const DOOR_X = 5.75;
const BACK_WINDOW = { left: -6, right: 4.3, bottom: 1.2, top: 6.1 };
const SIDE_WINDOW = { from: -3.3, to: 4.2, bottom: 1.2, top: 6.1 };
const TABLE = { x: 1.65, z: -3.1, top: 1.45 };

/** Greenhouse in the rain, where the moon comes in on every side. */
export default defineRoom({
	title: "house.greenhouse.title",
	bounds: { left: -6.6, right: 7, back: -4, front: 5.6, height: 6.85 },
	background: 0x0a1212,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.14 },
	camera: {
		position: [0.2, 3.9, 14],
		target: [0.2, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.62,
		turn: 0.55,
		tilt: [1.06, 1.6],
	},
	stops: { stand: -4, plants: 1.6, door: 5 },
	firstStop: "plants",

	// Figures fill the furniture in this order
	objects: [
		place(weather, { isIndoors: true }),
		place(roomShell, {
			wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x16282c, tiles: ["#8c8674", "#7d7868"],
			opening: SIDE_WINDOW, backOpenings: [BACK_WINDOW, doorOpening(DOOR_X)],
		}),
		place(glazing, { back: BACK_WINDOW, side: SIDE_WINDOW, frame: COLORS.frame }),
		place(moonlight, {}),

		place(planter, {
			at: [TABLE.x, 0, TABLE.z], width: 4.7, height: TABLE.top, wood: COLORS.wood, legs: COLORS.darkWood, pot: COLORS.clay,
			plants: [
				{ leaf: COLORS.leaf, flower: COLORS.pink },
				{ leaf: COLORS.darkLeaf, flower: 0xe6dcc0 },
				{ leaf: 0x6f9a48, flower: COLORS.mustard },
				{ leaf: COLORS.leaf, flower: 0x8f7fd0 },
			],
		}),
		place(steps, { at: [-3.95, 0, -3.8], width: 4.6, perStep: 4, wood: COLORS.wood, legs: COLORS.darkWood }),
		place(wallShelf, {
			at: [TABLE.x, 4.35, -4], width: 4.4, boards: 1, perBoard: 4, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 104, strength: 0.7, label: "house.greenhouse.objects.shelf",
		}),
		place(bench, { at: [-4.2, 0, 2.2], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(stool, { at: [-1, 0, 1.3], legs: COLORS.darkWood, seat: COLORS.mustard }),
		place(stool, { at: [4.6, 0, 1.6], legs: COLORS.darkWood, seat: 0x3f8f86 }),

		place(wateringCan, { at: [1.6, 0, 0.9], color: 0x4f8f9a }),
		place(fireflyJar, { at: [TABLE.x + 1, 0.49, TABLE.z + 0.2], light: 0xd8ff7a, lid: COLORS.clay }),
		place(hangingPlants, { spots: [[-5.2, 0.6, 1.3], [-0.9, -2.6, 1.1], [6, -1, 1.4]], pot: COLORS.clay, leaf: COLORS.leaf }),
		place(ceilingFan, { at: [-2.4, 6.1, 1.2], wood: COLORS.wood, metal: COLORS.trim }),
		place(bigPlant, { at: [6.2, 0, 2.6], pot: COLORS.clay, leaf: COLORS.darkLeaf, size: 2.3 }),
		place(bigPlant, { at: [4.45, 0, -3.3], pot: 0x4f8f9a, leaf: 0x5f9a50, size: 1.6, leaves: 11 }),
		place(door, { at: [DOOR_X, 0, -4], side: "right", wood: COLORS.wood, leaf: 0x35645a, light: 0xffc675, isFestive: true }),

		place(flowerPot, { at: [3, 0.3, 2.6], pot: COLORS.clay, cactus: COLORS.darkLeaf, flower: COLORS.pink }),
		place(flowerPot, { at: [-6, 0.3, 4], pot: 0x4f8f9a, cactus: COLORS.leaf, flower: COLORS.mustard }),
		place(decorations, {
			garlands: [[-6.5, -2.8], [-2.8, 1.2], [1.2, 4.8], [4.8, 6.9]], egg: [3.65, 1.46, -2.9], ghost: [5.1, 5.15, -3.3], bats: [[-4, 5.4, 0.7, 0.2]],
		}),
		place(achievements, {}),
	],
});
