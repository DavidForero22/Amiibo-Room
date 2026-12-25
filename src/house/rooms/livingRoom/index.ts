import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { coffeeTable } from "../../objects/coffeeTable";
import { cushion } from "../../objects/cushion";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { pendantLamp } from "../../objects/pendantLamp";
import { roomShell } from "../../objects/roomShell";
import { stool } from "../../objects/seats";
import { wallShelf } from "../../objects/wallShelf";
import { achievements } from "./achievements";
import { ambience } from "./ambience";
import { fireplace } from "./fireplace";
import { pendulumClock } from "./pendulumClock";
import { picture } from "./picture";
import { recordSleeve } from "./recordSleeve";
import { sideboard } from "./sideboard";
import { sofa } from "./sofa";
import { ejectButton } from "./ejectButton";
import { FILMS } from "./films";
import { tape } from "./tape";
import { television } from "./television";
import { turntable } from "./turntable";

const COLORS = {
	wall: 0x2f4f58,
	trim: 0x1b2c31,
	plaster: 0x9c8468,
	walnut: 0x7b4a30,
	darkWood: 0x4b2f22,
	dark: 0x22262a,
	rust: 0xa94f2f,
	mustard: 0xe8a03a,
	brass: 0xd9a441,
	cream: 0xe0cfa8,
	warmLight: 0xffbe7a,
};

const KITCHEN_DOOR_X = 7;
const GREENHOUSE_DOOR_X = -8.85;
const MUSIC = { x: -4.1, z: -3.2, top: 1.35 };
const TV_X = 3.75;

/** Living room by the fire, with a record always at hand. */
export default defineRoom({
	title: "house.livingRoom.title",
	bounds: { left: -10.05, right: 8.2, back: -4, front: 5.6, height: 6.85 },
	background: 0x0a0e10,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.14 },
	camera: {
		position: [-0.8, 3.7, 14],
		target: [-0.8, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 2.05,
		turn: 0.55,
		tilt: [1.1, 1.6],
	},
	stops: { sofa: -7.6, records: -4.1, fire: 0, television: 3.6, door: 6.4 },
	firstStop: "records",

	// Figures fill the furniture in this order
	objects: [
		place(roomShell, { wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x182225, backOpenings: [doorOpening(GREENHOUSE_DOOR_X), doorOpening(KITCHEN_DOOR_X)] }),
		place(ambience, {}),

		place(fireplace, { at: [0, 0, -4], plaster: COLORS.plaster, brick: "#7d3f2c", mortar: "#33231d", mantel: COLORS.walnut, log: COLORS.darkWood }),
		place(sofa, { at: [-7.2, 0, 1.2], color: COLORS.rust, legs: COLORS.darkWood }),
		place(coffeeTable, { at: [3.6, 0, 2], top: COLORS.walnut, legs: COLORS.dark, rug: ["#d8c39a", "#a94f2f", "#d8c39a", "#2f6a70", "#e8a03a"] }),
		place(wallShelf, {
			at: [MUSIC.x, 3.65, -4], width: 3.9, boards: 2, perBoard: 3, wood: COLORS.walnut, light: COLORS.warmLight,
			litAt: 41, strength: 0.8, label: "house.livingRoom.objects.shelf",
		}),
		place(television, { at: [TV_X, 0, -3.15], cabinet: COLORS.walnut, doors: 0x5f3722 }),
		place(wallShelf, {
			at: [TV_X, 5.25, -4], width: 4.4, boards: 1, perBoard: 4, wood: COLORS.walnut, light: COLORS.warmLight,
			litAt: 45, strength: 0.6, label: "house.livingRoom.objects.televisionShelf",
		}),
		place(stool, { at: [-1.6, 0, 1.2], legs: COLORS.darkWood, seat: COLORS.mustard }),
		place(stool, { at: [6.5, 0, 1.3], legs: COLORS.darkWood, seat: 0x2f6a70 }),

		place(sideboard, { at: [MUSIC.x, 0, MUSIC.z], width: 3.9, height: MUSIC.top, wood: COLORS.walnut, doors: 0x5f3722, legs: COLORS.brass }),
		place(turntable, { at: [MUSIC.x - 0.95, MUSIC.top, MUSIC.z + 0.02], wood: COLORS.darkWood, metal: 0xb9b4aa, song: "bossa" }),
		place(recordSleeve, { at: [MUSIC.x + 0.45, MUSIC.top, -3.72], song: "bossa", label: "house.livingRoom.objects.bossa" }),
		place(recordSleeve, { at: [MUSIC.x + 0.95, MUSIC.top, -3.5], song: "waltz", label: "house.livingRoom.objects.waltz" }),
		place(recordSleeve, { at: [MUSIC.x + 1.45, MUSIC.top, -3.28], song: "boogie", label: "house.livingRoom.objects.boogie" }),

		place(picture, { at: [0, 5, -3.5], frame: COLORS.walnut }),
		place(pendulumClock, { at: [-6.9, 0, -3.6], wood: COLORS.darkWood, backing: COLORS.dark, brass: COLORS.brass }),
		place(pendantLamp, { at: [1.3, 4.75, 1.7], shade: COLORS.mustard, light: 0xffc98a, strength: 0.8, label: "house.livingRoom.objects.lamp" }),
		place(door, { at: [GREENHOUSE_DOOR_X, 0, -4], side: "left", wood: COLORS.walnut, leaf: 0x4f7a4a, light: 0xbfd8ff }),
		place(door, { at: [KITCHEN_DOOR_X, 0, -4], side: "right", wood: COLORS.walnut, leaf: 0x35645a, light: 0xffc675, isFestive: true }),

		place(cushion, { at: [-0.6, 0.4, 2.9], color: COLORS.mustard }),
		place(cushion, { at: [-5, 0.4, 3.2], color: 0x2f6a70 }),
		...FILMS.map((film, i) => place(tape, { at: [TV_X + 1.85, 1.2 + i * 0.14, -2.85], film })),
		place(ejectButton, {}),
		place(decorations, {
			garlands: [[-9.95, -6.15], [6.15, 8.15]], edge: { from: -1.95, to: 1.95, y: 2.24, z: -2.56 },
			egg: [1.85, 2.47, -3], ghost: [-1.7, 4.5, -3.3], bats: [[-6.75, 5.95, 0.6, 0.2]],
			socks: [[-1.5, 2.12, -2.5], [1.5, 2.12, -2.5]],
		}),
		place(achievements, {}),
	],
});
