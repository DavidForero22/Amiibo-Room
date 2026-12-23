import { Group, MeshStandardMaterial, PlaneGeometry, SpotLight, type Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import { lerp, linear, vec, type Easing } from "../../engine/math";
import { buildLeg } from "./leg";

const WHEEL = 0.66;
/** Its load box, with the floor over the wheels. */
const BOX = { length: 4.9, height: 3.1, width: 2.9, floor: 0.95, middle: 1.25 };
/** The side door faces the house, which is behind it as seen from the street. */
const HATCH = { x: 0.1, width: 1.7, height: 2.3 };
const HEADLIGHT = 20;

interface VanOptions {
	body: number;
	cab: number;
	stripe: number;
	trousers: number;
}

export interface Van {
	/** Drives from one point of the street to another; it leaves and arrives out of sight if they are far. */
	drive: (from: number, to: number, seconds: number, ease: Easing) => Promise<void>;
	/** The jerk of a sudden stop. */
	brake: () => Promise<void>;
	setHatch: (open: boolean) => Promise<void>;
	/** On the edge of the side door, where the parcels come out. */
	hatch: Vector3;
	/** A leg comes up behind the parcel. */
	windUp: () => Promise<void>;
	/** It kicks out of the side door, and the van rocks. It goes back in on its own. */
	kick: () => void;
	/** Where it stops, along the street. */
	stop: number;
	setVisible: (visible: boolean) => void;
}

/** The delivery van. It drives towards -x and is only there during a delivery. */
export const van = defineObject<VanOptions, Van>((room, at, { body, cab, stripe, trousers }) => {
	const { materials, sound, tweens } = room;
	const whole = new Group();
	whole.position.copy(at);
	whole.visible = false;
	room.group.add(whole);
	/** What leans when it brakes: everything but the wheels. */
	const cabin = new Group();
	whole.add(cabin);
	const part = { parent: cabin };

	const cream = materials.plastic(body);
	const red = materials.plastic(cab);
	const dark = materials.matte(0x1c1a20, { roughness: 0.6 });
	const glass = materials.plastic(0x16202c, { roughness: 0.12 });
	const side = BOX.width / 2;

	room.decor(materials.box(7.2, 0.3, 2.7, 0.08), dark, [0, 0.85, 0], part);
	room.decor(materials.box(BOX.length, BOX.height, BOX.width, 0.16), cream, [BOX.middle, BOX.floor + BOX.height / 2, 0], part);
	room.decor(materials.box(2.3, 1.45, 2.75, 0.2), red, [-2.45, 1.65, 0], part);
	room.decor(materials.box(1.65, 1.45, 2.6, 0.24), red, [-1.95, 2.95, 0], part);
	room.decor(materials.box(0.12, 1.0, 2.2, 0.05), glass, [-2.75, 2.95, 0], part);
	for (const z of [-1, 1]) {
		room.decor(materials.box(1.05, 0.85, 0.08, 0.05), glass, [-1.95, 2.98, z * 1.29], part);
		room.decor(materials.box(BOX.length - 0.3, 0.3, 0.06, 0.02), materials.plastic(stripe), [BOX.middle, 1.35, z * (side + 0.01)], part);
	}
	room.decor(materials.box(0.22, 0.36, 2.8, 0.08), dark, [-3.62, 0.95, 0], part);
	room.decor(materials.box(0.08, 0.5, 1.3, 0.03), dark, [-3.6, 1.6, 0], part);

	const beam = materials.glow(0xfff0c4, 5);
	const tail = materials.glow(0xff2b1c, 2.4);
	for (const z of [-0.98, 0.98]) {
		room.decor(materials.cylinder(0.24, 0.24, 0.1, 20), beam, [-3.62, 1.62, z], {
			...part, rotation: [0, 0, Math.PI / 2], castShadow: false,
		});
		room.decor(materials.box(0.08, 0.5, 0.24, 0.03), tail, [BOX.middle + BOX.length / 2, 1.5, z * 1.25], { ...part, castShadow: false });
	}

	// A parcel with its ribbon, painted on both sides
	const emblem = new MeshStandardMaterial({ map: materials.paint(256, 256, drawEmblem), transparent: true, roughness: 0.5 });
	room.decor(new PlaneGeometry(1.7, 1.7), emblem, [BOX.middle, 2.7, side + 0.02], { ...part, castShadow: false });
	room.decor(new PlaneGeometry(1.7, 1.7), emblem, [2.45, 2.7, -side - 0.02], {
		...part, castShadow: false, rotation: [0, Math.PI, 0],
	});

	// The hole is painted: the load is dark but for its lamp
	const hold = new MeshStandardMaterial({
		color: 0x000000, emissive: 0xffffff, emissiveMap: materials.paint(64, 96, drawHold), emissiveIntensity: 0.9,
	});
	const floor = BOX.floor + 0.25;
	room.decor(new PlaneGeometry(HATCH.width, HATCH.height), hold, [HATCH.x, floor + HATCH.height / 2, -side - 0.015], {
		...part, castShadow: false, rotation: [0, Math.PI, 0],
	});
	const slider = new Group();
	cabin.add(slider);
	const door = { parent: slider };
	room.decor(materials.box(HATCH.width + 0.1, HATCH.height + 0.1, 0.1, 0.04), cream, [HATCH.x, floor + HATCH.height / 2, -side - 0.06], door);
	room.decor(materials.box(0.08, 0.5, 0.08, 0.02), dark, [HATCH.x - 0.6, floor + 1, -side - 0.13], door);

	// Behind the painted hole, which hides the hip
	const leg = buildLeg(room, { at: [HATCH.x, floor + 1.3, -side + 0.38], trousers, parent: cabin });

	const wheels = [-2.2, 2.3].flatMap((x) => [-1.12, 1.12].map((z) => buildWheel(room, whole, x, z)));

	// It exists from the start, off: adding a light later would freeze the scene for a moment
	const headlight = new SpotLight(0xffe9bd, 0, 26, 0.5, 0.7, 1.5);
	room.scene.add(headlight, headlight.target);

	const setX = (x: number) => {
		const travelled = x - whole.position.x;
		whole.position.x = x;
		for (const wheel of wheels) wheel.rotation.z -= travelled / WHEEL;
		headlight.position.set(x - 3.9, at.y + 2, at.z);
		headlight.target.position.set(x - 16, at.y, at.z - 0.6);
	};

	return {
		api: {
			stop: at.x,
			hatch: vec(at.x + HATCH.x, at.y + floor, at.z - side - 0.5),
			windUp: leg.windUp,
			kick: () => {
				void leg.strike().then(() => tweens.wait(0.22)).then(leg.tuck);
				void tweens.run(0.8, (t) => (cabin.rotation.x = Math.sin(t * Math.PI * 4) * 0.035 * (1 - t)), linear);
			},
			drive: (from, to, seconds, ease) => {
				whole.position.x = from;
				return tweens.run(seconds, (t) => setX(lerp(from, to, t)), ease);
			},
			brake: () =>
				tweens.run(0.7, (t) => {
					cabin.rotation.z = Math.sin(t * Math.PI * 3) * 0.03 * (1 - t);
					cabin.position.y = Math.abs(cabin.rotation.z);
				}),
			setHatch: async (open) => {
				sound.whoosh(4);
				const from = slider.position.x;
				await tweens.run(0.4, (t) => (slider.position.x = lerp(from, open ? HATCH.width : 0, t)));
				sound.knock("metal", 5, "metal");
			},
			setVisible: (visible) => {
				whole.visible = visible;
				headlight.intensity = visible ? HEADLIGHT : 0;
			},
		},
	};
});

const buildWheel = (room: LiveRoom, parent: Group, x: number, z: number) => {
	const { materials } = room;
	const wheel = new Group();
	wheel.position.set(x, WHEEL, z);
	parent.add(wheel);
	const flat = { parent: wheel, rotation: [Math.PI / 2, 0, 0] as const };
	room.decor(materials.cylinder(WHEEL, WHEEL, 0.46, 28), materials.matte(0x17161a), [0, 0, 0], flat);
	room.decor(materials.cylinder(0.32, 0.32, 0.5, 20), materials.matte(0xb9b2a4), [0, 0, 0], flat);
	// Without spokes one would not see it turn
	room.decor(materials.box(0.5, 0.1, 0.52, 0.02), materials.matte(0x4a4643), [0, 0, 0], { parent: wheel });
	return wheel;
};

const drawEmblem = (context: CanvasRenderingContext2D, size: number) => {
	context.fillStyle = "#1f7a70";
	context.beginPath();
	context.arc(size / 2, size / 2, size * 0.48, 0, Math.PI * 2);
	context.fill();
	context.fillStyle = "#e6d3ab";
	context.fillRect(size * 0.26, size * 0.4, size * 0.48, size * 0.36);
	context.fillRect(size * 0.22, size * 0.32, size * 0.56, size * 0.12);
	context.fillStyle = "#c8452c";
	context.fillRect(size * 0.46, size * 0.32, size * 0.08, size * 0.44);
	context.lineWidth = size * 0.045;
	context.strokeStyle = "#c8452c";
	for (const side of [-1, 1]) {
		context.beginPath();
		context.ellipse(size * (0.5 + side * 0.085), size * 0.26, size * 0.08, size * 0.05, side * 0.5, 0, Math.PI * 2);
		context.stroke();
	}
};

const drawHold = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const light = context.createRadialGradient(width / 2, 0, 2, width / 2, 0, height);
	light.addColorStop(0, "#ffce8a");
	light.addColorStop(1, "#24130c");
	context.fillStyle = light;
	context.fillRect(0, 0, width, height);
	context.fillStyle = "rgba(70,36,18,0.8)";
	context.fillRect(4, height * 0.62, 26, height * 0.38);
	context.fillRect(34, height * 0.74, 24, height * 0.26);
};
