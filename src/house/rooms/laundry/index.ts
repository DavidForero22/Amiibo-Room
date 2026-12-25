import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { door, doorOpening } from "../../objects/door";
import { roomShell } from "../../objects/roomShell";
import { bench } from "../../objects/seats";
import { shelf } from "../../objects/shelf";
import { wallShelf } from "../../objects/wallShelf";
import { achievements } from "./achievements";
import { ambience } from "./ambience";
import { basket } from "./basket";
import { clothesline } from "./clothesline";
import { drumMachine } from "./drumMachine";
import { fluorescentTube } from "./fluorescentTube";
import { ironingBoard } from "./ironingBoard";
import { wallBand } from "./wallBand";
import { waterHeater } from "./waterHeater";
import { worktop } from "./worktop";

const COLORS = {
	wall: 0x5d625f,
	trim: 0x23282d,
	band: 0x2b4663,
	enamel: 0xd2cdbf,
	wood: 0x8a5a38,
	darkWood: 0x4b2f22,
	copper: 0xb5683c,
	coral: 0xc9573f,
	mustard: 0xe8a03a,
	teal: 0x2f7f78,
	cream: 0xd8c8a4,
	warmLight: 0xffc98a,
};

const GARAGE_DOOR_X = -5.7;
const ARCADE_DOOR_X = -8;
const MACHINES = { washer: 0.95, dryer: 2.95, z: -3.15 };

/** Basement laundry: a tired tube, and a machine that shakes the house. */
export default defineRoom({
	title: "house.laundry.title",
	bounds: { left: -9.2, right: 7, back: -4, front: 5.6, height: 6.85 },
	background: 0x0b0d10,
	look: { exposure: 1.2, bloom: 0.36, occlusion: 2.2, reflections: 0.14 },
	camera: {
		position: [-1.1, 3.8, 14],
		target: [-1.1, 2.45, -1],
		fieldOfView: 36,
		fitsAt: 1.88,
		turn: 0.55,
		tilt: [1.08, 1.6],
	},
	stops: { arcade: -7.4, garage: -5.2, rack: -2.5, machines: 1.9, heater: 5.2 },
	firstStop: "machines",

	// Figures fill the furniture in this order
	objects: [
		place(roomShell, {
			wall: COLORS.wall, trim: COLORS.trim, ceiling: 0x25292c, tiles: ["#757a78", "#5f6564"],
			backOpenings: [doorOpening(GARAGE_DOOR_X), doorOpening(ARCADE_DOOR_X)],
		}),
		place(wallBand, { from: GARAGE_DOOR_X + 1.06, height: 2.3, color: COLORS.band, line: COLORS.mustard }),
		place(ambience, {}),

		place(drumMachine, {
			at: [MACHINES.washer, 0, MACHINES.z], kind: "washer", color: COLORS.enamel, trim: COLORS.teal,
			laundry: [0xc9573f, 0x3d6f9e, 0xe8a03a], label: "house.laundry.objects.washer",
		}),
		place(drumMachine, {
			at: [MACHINES.dryer, 0, MACHINES.z], kind: "dryer", color: COLORS.enamel, trim: COLORS.coral,
			laundry: [0xd8c8a4, 0x2f7f78, 0x8a5a86], label: "house.laundry.objects.dryer",
		}),
		place(worktop, { at: [1.95, 2.16, MACHINES.z], width: 4.1, wood: COLORS.wood }),
		place(wallShelf, {
			at: [1.95, 3.75, -4], width: 4, boards: 2, perBoard: 3, wood: COLORS.wood, light: COLORS.warmLight,
			litAt: 58, strength: 0.45, label: "house.laundry.objects.shelf",
		}),
		place(shelf, {
			at: [-2.5, 0, -3.4], width: 3.7, boards: [0.22, 1.9, 3.58], perBoard: 3,
			wood: COLORS.wood, backing: COLORS.trim, light: COLORS.warmLight, litAt: 62, strength: 0.4,
		}),
		place(ironingBoard, { at: [-3.4, 0, 1.4], cover: COLORS.teal, legs: 0x9aa0a4, iron: COLORS.coral }),
		place(bench, { at: [4.2, 0, 1.7], width: 3.1, wood: COLORS.darkWood, seat: COLORS.wood }),
		place(basket, { at: [0.4, 0, 1.5], wicker: "#a9743f", rim: COLORS.wood, socks: [COLORS.coral, COLORS.mustard, 0x3d6f9e] }),
		place(waterHeater, { at: [5.5, 1.3, -4], tank: COLORS.enamel, pipe: COLORS.copper, needle: COLORS.coral }),

		place(clothesline, {
			at: [-3.1, 6.35, 1], width: 7.8, peg: COLORS.cream,
			clothes: [
				{ kind: "towel", color: COLORS.coral, at: -0.9 },
				{ kind: "shirt", color: COLORS.cream, at: 0.45 },
				{ kind: "sock", color: COLORS.mustard, at: 1.4 },
				{ kind: "sock", color: COLORS.mustard, at: 1.75 },
				{ kind: "shorts", color: 0x3d6f9e, at: 2.6 },
			],
		}),
		place(fluorescentTube, { at: [2.6, 6.2, 1.2], casing: 0x8f9496, light: 0xe6efff }),
		place(door, { at: [ARCADE_DOOR_X, 0, -4], side: "left", wood: COLORS.wood, leaf: 0x7a3550, light: 0xff6a9a }),
		place(door, { at: [GARAGE_DOOR_X, 0, -4], side: "up", wood: COLORS.wood, leaf: 0x3d5a78, light: 0xffb566, isFestive: true }),
		place(achievements, {}),
	],
});
