import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { MeshBasicMaterial, PlaneGeometry, PointLight } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { defineObject } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import { clamp, randomBetween, vec, type Triple } from "../../engine/math";
import { banner } from "../../objects/festive/doorOrnament";
import {
	balloon, basket, bulbs, bunting, clover, clovers, eggs, egg, eyes, ghost, gift, hat, kumquat, lantern, pineGarland, silhouette, streamer,
	tombstone, tree, tulip, web, type Stretch,
} from "../../objects/festive/ornaments";
import { FESTIVE, FESTIVE_COLORS, PARTY, PINE_LEAVES, WARM_BULB } from "../../objects/festive/palette";
import { Trimmings } from "../../objects/festive/Trimmings";
import { PORCH_FLOOR } from "./porch";

/** Under the edge of the roof, over the ground floor at both sides of the porch, and along the porch. */
const EAVE = { y: 9.3, z: -2.8, reach: 9.5 };
const BAND = { y: 5.4, z: -3.58 };
const PORCH = { y: 4.85, z: -0.96, reach: 2.9 };
const ON_MAILBOX: Triple = [-2.4, 2, 3.5];
/** A present more under the tree each day, up to these. */
const GIFTS: readonly [x: number, z: number, width: number, height: number, paper: number, ribbon: number][] = [
	[-7.9, 2.7, 0.7, 0.6, FESTIVE.teal, FESTIVE.mustard],
	[-6.9, 3, 0.55, 0.45, FESTIVE.cream, FESTIVE.red],
	[-5.5, 2.9, 0.5, 0.65, FESTIVE.red, FESTIVE.cream],
	[-8.5, 1.8, 0.55, 0.5, FESTIVE.mustard, FESTIVE.teal],
	[-4.9, 1.4, 0.6, 0.4, FESTIVE.purple, FESTIVE.gold],
	[-7.5, 3.6, 0.45, 0.5, FESTIVE.red, FESTIVE.gold],
	[-6.2, 3.8, 0.6, 0.4, FESTIVE.teal, FESTIVE.cream],
	[-8.6, 3.3, 0.4, 0.7, FESTIVE.cream, FESTIVE.teal],
	[-5.3, 3.8, 0.45, 0.4, FESTIVE.mustard, FESTIVE.red],
	[-4.5, 2.6, 0.4, 0.5, FESTIVE.pine, FESTIVE.red],
];
const FIRST_GIFT = 22;

const stretch = (from: number, to: number, y: number, z: number): Stretch => ({ from: vec(from, y, z), to: vec(to, y, z) });
/** The same thing at both sides of the porch, in stretches. */
const alongBand = () => [[-9, -6], [-6, -2.9], [2.9, 6], [6, 9]].map(([from, to]) => stretch(from, to, BAND.y, BAND.z));
const alongEave = () => [[-9.6, -4.8], [-4.8, 0], [0, 4.8], [4.8, 9.6]].map(([from, to]) => stretch(from, to, 9.1, -2.7));

/** What the front of the house and its garden wear on festivities. Figures do not live here, so the ground can be used. */
export const festiveFront = defineObject((room) => {
	const { festivity } = room;
	if (!festivity) return {};
	const trim = new Trimmings(room);
	DRESS[festivity](room, trim);
	trim.hang();
	return {};
});

const eaveLights = (trim: Trimmings, colors: readonly number[]) =>
	bulbs(trim, stretch(-EAVE.reach, EAVE.reach, EAVE.y, EAVE.z), 0, 46, colors, 0.12);

const porchLights = (trim: Trimmings, colors: readonly number[]) =>
	bulbs(trim, stretch(-PORCH.reach, PORCH.reach, PORCH.y, PORCH.z), 0.28, 14, colors, 0.1);

/** One soft light, so that the colour of the season reaches the wall. */
const wash = (room: LiveRoom, color: number, strength: number, at: Triple) => {
	const light = new PointLight(color, strength, 14, 1.6);
	light.position.set(...at);
	room.switchable({ lights: [light], afterDark: true });
};

const DRESS: Record<NonNullable<LiveRoom["festivity"]>, (room: LiveRoom, trim: Trimmings) => void> = {
	carnival: (_room, trim) => {
		for (const part of alongEave()) bunting(trim, part, 0.75, 9, PARTY);
		bunting(trim, stretch(-PORCH.reach, PORCH.reach, PORCH.y - 0.1, PORCH.z), 0.4, 10, PARTY, 0.8);
		for (const [x, y, z, long, color] of [
			[-7.6, 5.2, -3.6, 2.2, FESTIVE.mustard], [-3.7, 5.2, -3.6, 2.9, FESTIVE.teal], [3.6, 5.2, -3.6, 2.6, FESTIVE.purple],
			[7.8, 5.2, -3.6, 2.4, FESTIVE.red], [-2.35, 4.7, -1.05, 2.4, FESTIVE.red], [2.35, 4.7, -1.05, 2.1, FESTIVE.mustard],
		]) streamer(trim, [x, y, z], long, color);
		balloon(trim, [-3, 3.3, 3.2], 1, FESTIVE.red, ON_MAILBOX);
		balloon(trim, [-2.2, 3.9, 3.5], 0.95, FESTIVE.mustard, ON_MAILBOX);
		balloon(trim, [-1.75, 3.1, 3.7], 0.9, FESTIVE.teal, ON_MAILBOX);
	},

	lunarNewYear: (room, trim) => {
		trim.tube([vec(-9.6, 9.25, -2.5), vec(0, 9.25, -2.5), vec(9.6, 9.25, -2.5)], 0.02, FESTIVE.gold);
		for (const x of [-8.2, -5.5, -2.9, 2.9, 5.5, 8.2]) lantern(trim, [x, 8.55, -2.5], 0.85);
		for (const x of [-2.02, 2.02]) lantern(trim, [x, 4.25, -0.95], 0.62);
		// Good wishes on both sides of the door, and prosperity over it
		banner(room, room.group, "新年快乐", [-1.62, 2.15, -3.72], 0.55, 3.1);
		banner(room, room.group, "万事如意", [1.62, 2.15, -3.72], 0.55, 3.1);
		banner(room, room.group, "恭喜发财", [0, 4.5, -3.7], 2.6, 0.5);
		kumquat(trim, [-4.5, 0, 0.2], 1.05);
		kumquat(trim, [7.2, 0, 0.5], 1.05);
		wash(room, 0xff5a30, 32, [0, 6, 1.5]);
	},

	saintPatrick: (room, trim) => {
		const { bulbs: colors } = FESTIVE_COLORS.saintPatrick;
		eaveLights(trim, colors);
		porchLights(trim, colors);
		for (const part of alongBand()) clovers(trim, part, 0.5, 0.55);
		for (const [x, z] of [[-6.6, 1.2], [-5.7, 0.3], [2.2, 2.6], [7.4, 0.8], [-3.3, 1.1], [5.9, 3.1]]) {
			clover(trim, [x, 0.62, z], 0.85, [-0.25, randomBetween(-0.5, 0.5), randomBetween(-0.2, 0.2)]);
		}
		hat(trim, ON_MAILBOX, 0.72);
		wash(room, 0x40e080, 24, [0, 8.6, 3.6]);
	},

	easter: (_room, trim) => {
		for (const part of alongEave()) eggs(trim, part, 0.65, 0.72);
		// On the lawn, on the hedges and on the steps
		([
			[-6.9, 0, 1.3, 1.25], [-3.3, 0, 1, 0.9], [2.35, 0, 3, 1.05], [7.1, 0, 0.6, 1.3], [-6, 0, 3.3, 0.85], [5.7, 0, 3.5, 0.95],
			[-5.9, 0.97, -3.2, 0.8], [6.6, 1.3, -3.1, 0.75], [1.75, PORCH_FLOOR, -1.6, 0.9], [-7.3, 1.3, -3.1, 0.8],
		] as const).forEach(([x, y, z, size], i) => egg(trim, [x, y, z], size, i, [0, i, i % 2 ? 0.3 : -0.2]));
		basket(trim, [-1.75, PORCH_FLOOR, -1.75], 1);
		for (let i = 0; i < 30; i++) {
			tulip(trim, [(i % 2 ? 1 : -1) * randomBetween(3.2, 8.4), 0, randomBetween(-2.1, -0.5)], randomBetween(0.8, 1.1), [0xe08a90, 0xefc860, 0xc3b2dc][i % 3]);
		}
	},

	halloween: (room, trim) => {
		silhouette(trim, [-5.7, 2.35, -3.86], "cat");
		silhouette(trim, [5.7, 6.75, -3.86], "witch");
		silhouette(trim, [0, 6.65, -3.86], "cat");
		ghost(trim, [-7.9, 0.9, -0.2], 1.3, 0.35);
		ghost(trim, [2.9, 5.45, 0.1], 1.05, -0.3);
		ghost(trim, [8.2, 4.1, -1.6], 0.95, -0.4);
		for (const [x, z, size, turn] of [[-6.7, 2.5, 1.1, 0.15], [-5.3, 3, 0.95, -0.2], [6.9, 1.4, 1.1, -0.15], [-3.4, 2.2, 0.8, 0.2]]) {
			tombstone(trim, [x, 0, z], size, turn);
		}
		for (const [x, y] of [[-6.6, 0.75], [-5.3, 0.6], [6.4, 0.7], [5, 0.62]]) eyes(trim, [x, y, -2.72]);
		web(trim, [-2.4, 4.75, -1], 0.95, -1);
		mist(room);
		wash(room, 0xa060ff, 26, [6, 8.2, 3.6]);
	},

	christmas: (room, trim) => {
		eaveLights(trim, [WARM_BULB]);
		for (const x of [-8.85, 8.85]) bulbs(trim, { from: vec(x, 9.2, -3.55), to: vec(x, 0.6, -3.55) }, 0, 20, [WARM_BULB], 0.09);
		for (const part of alongBand()) pineGarland(trim, part, 0.42, PINE_LEAVES, WARM_BULB);
		pineGarland(trim, stretch(-PORCH.reach, PORCH.reach, PORCH.y + 0.1, PORCH.z), 0.3, PINE_LEAVES, WARM_BULB);
		tree(trim, [-6.6, 0, 0.9], 1.3);
		room.collider(ColliderDesc.cylinder(1.5, 1.35), [-6.6, 1.5, 0.9]);
		const today = new Date().getDate();
		for (const [x, z, width, height, paper, ribbon] of GIFTS.slice(0, Math.max(3, today - FIRST_GIFT + 1))) {
			gift(trim, [x, 0, z], width, height, paper, ribbon, randomBetween(-0.3, 0.3));
			room.collider(ColliderDesc.cuboid(width / 2, height / 2, width / 2), [x, height / 2, z]);
		}
		wash(room, 0xffb566, 24, [0, 7, 3]);
	},
};

/** Low fog that does not move, as a single sheet of soft patches. */
const mist = (room: LiveRoom) => {
	const soft = room.materials.paint(128, 128, (context, width, height) => {
		const patch = context.createRadialGradient(width / 2, height / 2, 4, width / 2, height / 2, width / 2 - 2);
		patch.addColorStop(0, "rgba(255,255,255,0.5)");
		patch.addColorStop(1, "rgba(255,255,255,0)");
		context.fillStyle = patch;
		context.fillRect(0, 0, width, height);
	});
	const patches = Array.from({ length: 24 }, (_, i) =>
		// From the back to the front, so that they mix well
		new PlaneGeometry(randomBetween(4, 7), randomBetween(1.2, 2)).translate(randomBetween(-9, 9), randomBetween(0.3, 0.7), 0.5 + (i / 24) * 5.5)
	);
	const fog = new MeshBasicMaterial({ map: soft, color: 0x7f8fb8, transparent: true, depthWrite: false });
	const sheet = room.decor(mergeGeometries(patches), fog, [0, 0, 0], { castShadow: false, receiveShadow: false, moves: true });
	sheet.renderOrder = 1;
	const gaze = vec();
	sheet.onBeforeRender = (_renderer, _scene, camera) => {
		// From the side, as when the van comes, the patches would be seen as stripes
		fog.opacity = 0.45 * clamp((Math.abs(camera.getWorldDirection(gaze).z) - 0.6) * 4, 0, 1);
	};
};
