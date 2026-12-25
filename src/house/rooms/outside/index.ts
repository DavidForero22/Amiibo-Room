import { place } from "../../engine/defineObject";
import { defineRoom } from "../../engine/defineRoom";
import { openAir } from "../../objects/weather/openAir";
import { rain } from "../../objects/weather/rain";
import { skyline } from "../../objects/weather/skyline";
import { snow } from "../../objects/weather/snow";
import { weather } from "../../objects/weather/weather";
import { PLAN } from "../../plan";
import { achievements } from "./achievements";
import { ball } from "./ball";
import { delivery } from "./delivery";
import { festiveFront } from "./festiveFront";
import { doorHole, frontDoor } from "./frontDoor";
import { houseFront } from "./houseFront";
import { mailbox } from "./mailbox";
import { parcel } from "./parcel";
import { porch, PORCH_FLOOR } from "./porch";
import { sign } from "./sign";
import { snowyGround, street } from "./street";
import { streetLamp } from "./streetLamp";
import { van } from "./van";

const COLORS = {
	siding: 0x6d3a3c,
	trim: 0xcab79a,
	roof: 0x2b2230,
	wood: 0x7b4a30,
	teal: 0x1f7a70,
	red: 0xc8452c,
	mustard: 0xe8a03a,
	cream: 0xe6d3ab,
	hedge: 0x2f5038,
	metal: 0x2d2a30,
	warmLight: 0xffb566,
};

/** The lit windows of the front, by the room behind each one. */
const WINDOWS = [
	{ at: [0, 7.1], size: [2.6, 2], litAt: PLAN.bedroom.unlockAt },
	{ at: [-5.7, 2.7], size: [2.8, 2.2], litAt: PLAN.kitchen.unlockAt },
	{ at: [5.7, 7.1], size: [1.9, 1.9], litAt: PLAN.bathroom.unlockAt },
	{ at: [5.7, 2.7], size: [2.8, 2.2], litAt: PLAN.livingRoom.unlockAt },
	{ at: [-5.7, 7.1], size: [1.9, 1.9], litAt: PLAN.library.unlockAt },
] as const;

/** In front of the house: the porch keeps the rain off the door. */
const OPEN_AIR = { left: -26, right: 30, back: -0.6, front: 13, height: 13 };

/** Where snow lies: the two parts of the roof, the one of the porch and the hedges. */
const SNOW_LAYERS = [
	{ at: [0, 9.7, -3.8], size: [19.5, 0.14, 1.9] },
	{ at: [0, 11.46, -5.47], size: [19.7, 0.16, 5.9], tilt: 0.68 },
	{ at: [0, 5.42, -2.43], size: [6.2, 0.13, 3.5], tilt: 0.13 },
	{ at: [-5.8, 1.03, -3.25], size: [4.3, 0.1, 0.75] },
	{ at: [5.8, 1.03, -3.25], size: [4.3, 0.1, 0.75] },
	{ at: [-7.5, 1.37, -3.15], size: [1, 0.1, 0.85] },
	{ at: [7.5, 1.37, -3.15], size: [1, 0.1, 0.85] },
] as const;

/** In front of the house, on the street: where the van leaves the parcels. It follows the time and the weather. */
export default defineRoom({
	title: "house.outside.title",
	bounds: { left: -9, right: 9, back: -4, front: 6.2, height: 9.4 },
	background: 0x10131f,
	look: { exposure: 1.25, bloom: 0.4, occlusion: 2, reflections: 0.16 },
	camera: {
		position: [1.6, 5.6, 20],
		target: [0.5, 2.8, -2],
		fieldOfView: 36,
		fitsAt: 1.72,
		turn: 0.5,
		tilt: [1.2, 1.55],
	},
	stops: { kitchen: -5.2, door: 0, lamp: 5.6 },
	firstStop: "door",

	objects: [
		// First: the rest take the light from it
		place(weather, {}),
		place(openAir, { at: [-4, 6, 8] }),
		place(skyline, { at: [12, -6, 0], height: 40 }),
		place(street, {}),
		place(rain, { area: OPEN_AIR }),
		place(snow, { area: OPEN_AIR, layers: SNOW_LAYERS, ground: snowyGround(-4) }),

		place(houseFront, {
			siding: COLORS.siding, trim: COLORS.trim, roof: COLORS.roof, door: doorHole(0), windows: WINDOWS,
			hedge: COLORS.hedge,
		}),
		place(porch, { at: [0, 0, -4], wood: COLORS.wood, trim: COLORS.trim, roof: COLORS.roof }),
		place(frontDoor, { at: [0, PORCH_FLOOR, -4], side: "in", leaf: COLORS.teal, frame: COLORS.trim, light: COLORS.warmLight }),
		place(streetLamp, { at: [6.6, 0, 5.3], pole: COLORS.metal, light: 0xffa45c }),
		place(mailbox, { at: [-2.4, 0, 3.5], post: COLORS.wood, box: COLORS.red, flag: COLORS.mustard }),

		place(parcel, { at: [0, PORCH_FLOOR, -2.45], cardboard: 0xc48d55, tape: COLORS.teal }),
		place(van, { at: [2.6, -0.18, 8.3], body: COLORS.cream, cab: COLORS.red, stripe: COLORS.mustard, trousers: 0x2f5f8a }),
		place(sign, { at: [4, 0, 1.4], facing: -0.12, frame: COLORS.mustard, post: COLORS.wood, light: 0xffdf9a }),
		place(ball, { at: [-4.7, 0.5, 2.3], colors: ["#e6d3ab", "#c8452c"] }),
		place(festiveFront, {}),
		place(achievements, {}),
	],

	delivery,
});
