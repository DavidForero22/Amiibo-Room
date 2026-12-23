import { Quaternion, type Vector3 } from "three";
import type { Delivery } from "../../engine/defineRoom";
import type { Item } from "../../engine/Item";
import type { LiveRoom } from "../../engine/LiveRoom";
import { easeOut, easeOutBack, linear, randomBetween, UP, vec, type Easing } from "../../engine/math";
import { createSparks } from "../../objects/sparks";
import { frontDoor } from "./frontDoor";
import { parcel, viewOf, type Parcel, type Tilt } from "./parcel";
import { van, type Van } from "./van";

const SPARKS = [0x8ff0c8, 0xffb046, 0xff4b2e, 0xf3e3c8];
/** The van comes from far down the street and leaves past the camera. */
const FAR = 58;
const GONE = -46;

const SHOTS = {
	/** From the pavement. Tall screens cannot fit the van and the door at once: only the van. */
	both: { from: vec(-13, 4.4, 5), to: vec(3, 1.7, 2.9) },
	van: { from: vec(-10, 4.2, 6.6), to: vec(3, 1.8, 7.6) },
	/** From the garden: the side door of the van, and then the doormat with hardly a step. */
	hatch: { from: vec(-1.7, 2.5, 0.3), to: vec(2.2, 1.8, 6.6) },
	/** Tall screens step back from every shot, and here the porch is right behind. */
	hatchTall: { from: vec(0.6, 2.3, 3.1), to: vec(2.75, 1.8, 6.2) },
	doormat: { from: vec(-3.9, 2.6, 2.2), to: vec(0, 0.9, -2.3) },
};

/** Seconds the parcel flies, how high over a straight line, and how it touches down: on an edge, a bit short. */
const FLIGHT = { seconds: 0.68, lift: 0.95, short: vec(0.12, 0, 0.35) };
const TOUCHDOWN: Tilt = { tumble: 0.62, turn: 0.5, roll: 0.22 };

const slowDown: Easing = (t) => 1 - (1 - t) ** 2.4;
const speedUp: Easing = (t) => t ** 2.2;
const turned = (angle: number) => new Quaternion().setFromAxisAngle(UP, angle);

/** How the parcel gets to the door, and what happens when it is opened. */
export const delivery: Delivery = {
	/** The van comes down the street, stops, and a leg kicks the parcel onto the doormat. */
	async arrive(room) {
		const { camera, sound, tweens } = room;
		const truck = room.get(van);
		const box = room.get(parcel);
		const view = viewOf(box.home);
		room.notice("house.say.vanComing");

		if (!tweens.reducedMotion) {
			const { from, to } = camera.slides ? SHOTS.van : SHOTS.both;
			void camera.moveTo(from, to, 1.3);
			await tweens.wait(0.5);
			truck.setVisible(true);
			sound.motor(3.8, 0.6);
			await truck.drive(FAR, truck.stop, 4, slowDown);
			sound.horn();
			await truck.brake();

			const near = camera.slides ? SHOTS.hatchTall : SHOTS.hatch;
			void camera.moveTo(near.from, near.to, 1);
			await truck.setHatch(true);
			await tweens.wait(0.3);
			await kickOut(room, truck, box);
		} else {
			box.setStaged(true);
			sound.knock("wood", 9, "wood");
		}
		await box.settle();
		room.notice("house.say.delivered");

		if (!tweens.reducedMotion) {
			void truck.setHatch(false);
			await tweens.wait(0.45);
			sound.motor(3, 2.2);
			void truck.drive(truck.stop, GONE, 3, speedUp).then(() => truck.setVisible(false));
			await tweens.wait(0.9);
		}
		await camera.moveTo(view.from, view.to, 1.4);
		await tweens.wait(0.7);
		await camera.endStage(1.2, box.home.x);
	},

	/** You peel the tape, the flaps give way, the figure shows itself and goes into the house. */
	async open(room, figure) {
		const { camera, sound, tweens } = room;
		const box = room.get(parcel);
		const door = room.get(frontDoor);
		const view = viewOf(box.home);
		box.setStaged(true);
		await camera.moveTo(view.from, view.to, 1.1);

		let heard = 0;
		const isOpen = await room.askGesture({
			label: "house.outside.parcel.gesture",
			hint: "house.outside.parcel.hint",
			effort: 1.3,
			onStep: (progress) => {
				box.peel(progress);
				camera.shake(progress * 0.05);
				if (progress < heard + 0.05) return;
				heard = progress;
				sound.rip();
				sound.note(200 + progress * 560, 0.05);
			},
		});
		if (!isOpen) {
			box.setStaged(false);
			await camera.endStage(0.9);
			return false;
		}

		room.achieve("urgentMail");
		room.achieve("regularCustomer");
		const sparks = createSparks(room, SPARKS);
		const start = box.home.clone().add(vec(0, 0.2, 0));
		const item = await room.addFigure(figure, start);
		item.guide(true);
		item.mesh.scale.setScalar(0.001);
		void box.burst();
		await tweens.wait(0.22);
		sound.boom();
		sound.fanfare(494);
		camera.shake(0.7);
		sparks.burst(start.clone().add(vec(0, 0.9, 0)), vec(0, 1, 0.45), 9, 0.7);
		room.after(0.25, () => room.reveal(figure));
		await showOff(room, item, start, box.home.clone().add(vec(0.35, 0.75, 2.1)));

		// It goes in on its own: it lives in the house
		void box.vanish();
		await door.swing(true);
		sound.whoosh(10);
		await item.flyTo(door.inside, 0, { arc: 0.9, duration: 0.75 });
		room.discard(item);
		await door.swing(false);
		box.setStaged(false);
		await camera.endStage(1.2, box.home.x);
		return true;
	},
};

/** A leg shoves the parcel to the edge, and then kicks it all the way to the doormat. */
const kickOut = async ({ camera, sound, tweens }: LiveRoom, truck: Van, box: Parcel) => {
	const { hatch } = truck;
	box.setStaged(true);
	sound.knock("wood", 3, "wood");
	// Two shoves from inside, the second one leaves it wobbling on the edge
	for (const [from, to] of [[1.2, 0.6], [0.6, 0]]) {
		await tweens.run(0.24, (t) => {
			const isLast = to === 0;
			box.put(hatch.clone().add(vec(0, 0, from + (to - from) * t)), {
				tumble: isLast ? -Math.sin(t * Math.PI) * 0.16 : 0, turn: 0, roll: 0,
			});
		}, easeOut);
		sound.knock("wood", 3, "wood");
		await tweens.wait(0.12);
	}
	await truck.windUp();
	await tweens.wait(0.16);

	truck.kick();
	sound.whoosh(18);
	sound.knock("wood", 12, "plastic");
	camera.shake(0.3);
	const fallen = box.home.clone().add(FLIGHT.short);
	// The view stays a moment with the leg before it follows the parcel
	void tweens.wait(0.16).then(() => camera.moveTo(SHOTS.doormat.from, SHOTS.doormat.to, FLIGHT.seconds - 0.16));
	await tweens.run(FLIGHT.seconds, (t) => {
		const spot = vec().lerpVectors(hatch, fallen, t);
		spot.y += 4 * FLIGHT.lift * t * (1 - t);
		box.put(spot, {
			// Once over itself, and it still has a bit left when it touches the floor
			tumble: (TOUCHDOWN.tumble - Math.PI * 2) * t,
			turn: TOUCHDOWN.turn * t,
			roll: TOUCHDOWN.roll * t,
		});
	}, linear);

	sound.knock("wood", 16, "wood");
	camera.shake(0.55);
	await box.bounce(fallen, TOUCHDOWN, (strength) => {
		sound.knock("wood", 4 + strength * 14, "wood");
		camera.shake(strength * 0.45);
	});
};

/** The figure jumps out in front of the camera and lets itself be seen from both sides. */
const showOff = async ({ tweens }: LiveRoom, item: Item, from: Vector3, near: Vector3) => {
	const spins = randomBetween(8, 10);
	await tweens.run(0.6, (t) => {
		item.mesh.scale.setScalar(0.2 + t * 0.85);
		const spot = vec().lerpVectors(from, near, t);
		spot.y += Math.sin(Math.min(t, 1) * Math.PI) * 0.7;
		item.put(spot, turned((1 - t) * -spins));
	}, easeOutBack);
	void tweens.run(1.6, (t) => {
		const hover = near.clone().setY(near.y + Math.sin(t * Math.PI) * 0.12);
		item.put(hover, turned(Math.sin(t * Math.PI * 2) * 0.35));
	}, linear);
	await tweens.wait(1.6);
	void tweens.run(0.2, (t) => item.mesh.scale.setScalar(1.05 - 0.05 * t), easeOut);
};
