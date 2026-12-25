import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { decorations } from "../../objects/festive/decorations";
import { neonSign } from "../../objects/neonSign";
import { pendantLamp } from "../../objects/pendantLamp";
import { roomShell } from "../../objects/roomShell";
import { bench, stool } from "../../objects/seats";
import { shelf } from "../../objects/shelf";
import { wallShelf } from "../../objects/wallShelf";
import { ambience } from "./ambience";
import { brokenMachine } from "./brokenMachine";
import { carpet } from "./carpet";
import { footballTable } from "./footballTable";
import { jukebox } from "./jukebox";
import { PLAY_TUBES } from "./playTubes";
import { rooftopMachine } from "./rooftopMachine";

const COLORS = {
	wall: 0x3d3150,
	trim: 0x1c1626,
	walnut: 0x7b4a30,
	darkWood: 0x4b2f22,
	dark: 0x241e2c,
	pink: 0xff4d8d,
	red: 0xc8452c,
	blue: 0x2f6fa8,
	teal: 0x2f7f78,
	mustard: 0xe8a03a,
	warmLight: 0xffc98a,
};

const DOOR_X = 7;

/** Arcade in the basement: neon, loud carpet and a machine that still works. */
export default defineRoom({
	title: "house.arcade.title",
	bounds: { left: -8, right: 8.2, back: -4, front: 5.6, height: 6.85 },
	background: 0x0b0910,
	look: { exposure: 1.2, bloom: 0.4, occlusion: 2.2, reflections: 0.14 },
	camera: {
		position: [0.1, 3.7, 14],
		target: [0.1, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.84,
		turn: 0.55,
		tilt: [1.1, 1.6],
	},
	stops: { shelf: -5.6, jukebox: -3, machines: 0, bench: 3.9, door: 6.4 },
	firstStop: "machines",

	// Figures fill the furniture in this order
	objects: [
		place(roomShell, { wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x17131d, backOpenings: [doorOpening(DOOR_X)] }),
		place(carpet, { base: "#1f2240", print: ["#8f3b66", "#2c7f8f", "#a87a34", "#5b4a94"] }),
		place(ambience, {}),

		place(rooftopMachine, {
			at: [0.6, 0, -3.2], sides: COLORS.red, trim: COLORS.mustard, button: COLORS.mustard, marquee: "#e8a03a", ink: "#5a1e1a",
		}),
		place(brokenMachine, {
			at: [-1.25, 0, -3.2], sides: COLORS.blue, trim: COLORS.mustard, button: COLORS.red, marquee: "#d8c8a4", ink: "#24344a",
		}),
		place(wallShelf, {
			at: [3.8, 3.35, -4], width: 4, boards: 2, perBoard: 4, wood: COLORS.walnut, light: COLORS.warmLight,
			litAt: 78, strength: 0.7, label: "house.arcade.objects.shelf",
		}),
		place(bench, { at: [3.8, 0, -3.1], width: 3.6, wood: COLORS.darkWood, seat: COLORS.walnut }),
		place(shelf, {
			at: [-6.05, 0, -3.4], width: 3.4, boards: [0.22, 1.9, 3.58], perBoard: 3,
			wood: COLORS.walnut, backing: COLORS.dark, light: COLORS.warmLight, litAt: 82, strength: 0.5,
		}),
		place(stool, { at: [2.1, 0, 1.9], legs: COLORS.darkWood, seat: COLORS.teal }),
		place(stool, { at: [5.5, 0, 1.3], legs: COLORS.darkWood, seat: COLORS.mustard }),

		place(jukebox, {
			at: [-3.2, 0, -3.4], wood: COLORS.darkWood, metal: 0xb9b4aa,
			lights: [0xff5a3c, 0xffb03a, 0x35c8e8, 0xff4d8d], songs: ["disco", "neon", "boogie"],
		}),
		place(footballTable, { at: [-3.2, 0, 1.5], wood: COLORS.walnut, legs: COLORS.darkWood, field: 0x3f7a4c, teams: [COLORS.red, COLORS.blue] }),
		place(neonSign, {
			at: [-0.3, 5.95, -3.9], tubes: PLAY_TUBES, width: 3, height: 1.4, light: COLORS.pink, strength: 0.5,
			label: "house.arcade.objects.neon",
		}),
		place(pendantLamp, { at: [-3.2, 5.1, 1.4], shade: COLORS.teal, light: 0xffd9a8, strength: 0.55, label: "house.arcade.objects.lamp" }),
		place(door, { at: [DOOR_X, 0, -4], side: "right", wood: COLORS.walnut, leaf: 0x2f6a70, light: 0xdfe9ff, isFestive: true }),
		place(decorations, {
			garlands: [[-7.9, -2.1], [6, 8.1]], egg: [5.62, 3.43, -3.45], ghost: [1.55, 4.9, -3.4], bats: [[-4.9, 6, 0.6, 0.2]],
		}),
	],
});
