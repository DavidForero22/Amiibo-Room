import { Quaternion, type Vector3 } from "three";
import type { Item } from "../../engine/Item";
import type { LiveRoom } from "../../engine/LiveRoom";
import { clamp, easeInOutSoft, lerp, linear, UP, vec, type Easing } from "../../engine/math";
import { FESTIVE_COLORS } from "../../objects/festive/palette";
import { createSparks } from "../../objects/sparks";
import type { FrontDoor } from "./frontDoor";
import { PARCEL_HEIGHT, type Parcel } from "./parcel";

const PAPER = [0xf6ead0, 0xf6ead0, 0x2f8f7c, 0xffb046];
/** How flat the box gets before it lets go. */
const PRESSED = 0.42;
const OPEN = 2;
/** Where the figure hangs in the air, and where it lands: on the closed box. */
const TOP = 2.35;
const LID = PARCEL_HEIGHT + 0.05;
/** Its foot has to fit between the walls of the box. */
const FOOT = 0.53;
/** On its way to the door it shows its back, a bit sideways, or it would be seen edge on. */
const LEAVING = -2.8;
/** Far enough to the side of the door for the wall to hide the widest figure. */
const ASIDE = 2.3;

const slowDown: Easing = (t) => 1 - (1 - t) ** 2.8;
const fall: Easing = (t) => t * t;
const turned = (angle: number) => new Quaternion().setFromAxisAngle(UP, angle);

/** A jack-in-the-box: it presses down, lets go, and shuts in time to catch the figure on its lid. */
export const springOut = async (room: LiveRoom, box: Parcel, item: Item, reveal: () => void) => {
	const { camera, sound, tweens } = room;
	const { home } = box;
	const at = (height: number, turn = 0) => item.put(home.clone().add(vec(0, height, 0)), turned(turn));
	const look = (from: Vector3, to: Vector3, seconds: number, ease?: Easing) =>
		void camera.moveTo(home.clone().add(from), home.clone().add(to), seconds, ease);

	if (tweens.reducedMotion) {
		sound.fanfare(494);
		at(LID);
		item.mesh.scale.setScalar(0.001);
		await tweens.run(0.25, (t) => item.mesh.scale.setScalar(Math.max(0.001, t)));
		reveal();
		return tweens.wait(2.4);
	}

	item.mesh.visible = false;
	look(vec(0.9, 1.7, 5.6), vec(0.05, 1.25, 0), 0.9);
	sound.creak();
	await tweens.run(0.55, (t) => box.press(PRESSED * t), slowDown);
	// It holds its breath
	await tweens.run(0.34, (t) => box.press(PRESSED + 0.02 * t, Math.sin(t * 26) * 0.012), linear);

	item.mesh.visible = true;
	sound.pop();
	sound.whoosh(12);
	camera.shake(0.12);
	// They fall on their own clock: skipping the scene would leave them in the air
	if (!tweens.isSkipping) {
		const { festivity } = room;
		// Carnival is the day for confetti
		const count = festivity === "carnival" ? 110 : festivity ? 34 : 16;
		createSparks(room, festivity ? FESTIVE_COLORS[festivity].confetti : PAPER, { count, glow: 1, seconds: [1.6, 2.6], size: [0.07, 0.11] })
			.burst(home.clone().add(vec(0, PARCEL_HEIGHT, 0)), UP, 3.8, 0.8);
	}
	void tweens.run(0.7, (t) => box.press(PRESSED * Math.cos(t * Math.PI * 3.5) * (1 - t) ** 2), linear);
	void tweens.run(0.16, (t) => box.open(OPEN * t), slowDown);
	look(vec(0.8, 1.7, 5.4), vec(0.05, 2.05, 0), 0.55, slowDown);
	const inBox = Math.min(0.8, FOOT / item.foot);
	await tweens.run(0.52, (t) => {
		// Long while it is fast
		stretch(item, -0.28 * (1 - t), lerp(inBox, 1, Math.min(1, t * 2)));
		at(lerp(0.05, TOP, t), Math.PI * 4 * t);
	}, slowDown);

	// Hanging in the air is when it is best seen
	sound.fanfare(494);
	reveal();
	void tweens.wait(0.16).then(() => {
		sound.rustle(false, 0.3);
		return tweens.run(0.3, (t) => box.open(OPEN * (1 - t)));
	});
	await tweens.run(0.52, (t) => at(TOP + Math.sin(t * Math.PI) * 0.07, Math.sin(t * Math.PI * 2) * 0.12), linear);
	look(vec(0.8, 1.9, 5.2), vec(0.05, 1.35, 0), 0.6);
	await tweens.run(0.3, (t) => {
		stretch(item, -0.1 * t);
		at(lerp(TOP, LID, t));
	}, fall);
	sound.knock("wood", 10, "plastic");
	camera.shake(0.12);
	await tweens.run(0.5, (t) => {
		const give = Math.cos(t * Math.PI * 3) * (1 - t) ** 1.6;
		box.press(0.24 * give);
		stretch(item, 0.18 * give);
		at(LID * (1 - 0.24 * give));
	}, linear);
	await tweens.run(1.4, (t) => at(LID, Math.sin(t * Math.PI * 2) * 0.3), easeInOutSoft);
};

/** It hops off the box into the house, and around the corner, out of sight before the door shuts. */
export const goIn = async (room: LiveRoom, box: Parcel, item: Item, door: FrontDoor) => {
	const { sound, tweens } = room;
	const from = item.position.clone();
	void door.swing(true);
	await tweens.run(0.28, (t) => item.put(from, turned(LEAVING * t)));
	void tweens.wait(0.34).then(() => box.vanish());
	await hop(room, item, door.inside, { height: 0.75, seconds: 0.6, facing: LEAVING });
	sound.whoosh(6);
	await Promise.all([
		hop(room, item, door.inside.clone().add(vec(ASIDE, 0, 0)), { height: 0.28, seconds: 0.42, facing: LEAVING }),
		// The wall already hides it by the time it lands
		tweens.wait(0.52).then(() => door.swing(false)),
	]);
};

/** Crouches, jumps in an arc and takes the blow. */
const hop = async ({ sound, tweens }: LiveRoom, item: Item, to: Vector3, { height, seconds, facing }: { height: number; seconds: number; facing: number }) => {
	const from = item.position.clone();
	await tweens.run(0.14, (t) => stretch(item, 0.18 * t), slowDown);
	await tweens.run(seconds, (t) => {
		const spot = vec().lerpVectors(from, to, t);
		spot.y += 4 * height * t * (1 - t);
		stretch(item, lerp(0.18, -Math.abs(t - 0.5) * 0.2, clamp(t * 6, 0, 1)));
		item.put(spot, turned(facing));
	}, linear);
	sound.knock("wood", 4, "plastic");
	await tweens.run(0.2, (t) => stretch(item, Math.sin(t * Math.PI) * 0.14), linear);
};

/** Squashed if `amount` is positive, stretched if it is negative. */
const stretch = (item: Item, amount: number, size = 1) =>
	item.mesh.scale.set(size * (1 + amount * 0.45), size * (1 - amount), size * (1 + amount * 0.45));
