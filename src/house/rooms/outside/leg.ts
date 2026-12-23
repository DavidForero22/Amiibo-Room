import { CapsuleGeometry, Group } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import { easeInOutSoft, easeOut, lerp, type Triple } from "../../engine/math";

const THIGH = 0.82;
const SHIN = 0.8;

/** Angles of the hip and the knee. The leg hangs at 0 and lifts towards -z. */
interface Pose {
	hip: number;
	knee: number;
}

const TUCKED: Pose = { hip: 0.5, knee: -1.5 };
const CHAMBERED: Pose = { hip: 2, knee: -2.35 };
const STRETCHED: Pose = { hip: 1.24, knee: 0 };
/** Stretched, the leg springs back a little before it goes in. */
const SPRUNG: Pose = { hip: 1.36, knee: -0.3 };

interface LegOptions {
	/** Where the hip is, inside `parent`. */
	at: Triple;
	trousers: number;
	parent: Group;
}

/** The leg of whoever drives the van. Nobody has seen the rest. */
export const buildLeg = (room: LiveRoom, { at, trousers, parent }: LegOptions) => {
	const { materials, tweens } = room;
	const cloth = materials.matte(trousers);
	const leather = materials.plastic(0x2a1d1a, { roughness: 0.5 });
	const sole = materials.matte(0xcab79a);

	const hip = new Group();
	hip.position.set(...at);
	hip.visible = false;
	parent.add(hip);
	room.decor(materials.keep(new CapsuleGeometry(0.23, THIGH, 6, 16)), cloth, [0, -THIGH / 2, 0], { parent: hip });

	const knee = new Group();
	knee.position.y = -THIGH;
	hip.add(knee);
	const part = { parent: knee };
	room.decor(materials.keep(new CapsuleGeometry(0.19, SHIN - 0.25, 6, 16)), cloth, [0, -SHIN / 2 + 0.08, 0], part);
	room.decor(materials.cylinder(0.24, 0.22, 0.12, 20), cloth, [0, -SHIN + 0.2, 0], part);
	room.decor(materials.cylinder(0.17, 0.19, 0.3, 20), leather, [0, -SHIN + 0.06, 0], part);
	room.decor(materials.box(0.36, 0.26, 0.72, 0.12), leather, [0, -SHIN - 0.08, -0.15], part);
	room.decor(materials.box(0.4, 0.09, 0.78, 0.04), sole, [0, -SHIN - 0.22, -0.15], part);

	const pose = { ...TUCKED };
	const bend = (to: Pose, seconds: number, ease = easeInOutSoft) => {
		const from = { ...pose };
		return tweens.run(seconds, (t) => {
			hip.rotation.x = pose.hip = lerp(from.hip, to.hip, t);
			knee.rotation.x = pose.knee = lerp(from.knee, to.knee, t);
		}, ease);
	};

	return {
		/** Lifts the knee to gather strength. */
		windUp: async () => {
			hip.visible = true;
			await bend(CHAMBERED, 0.42);
		},
		/** The kick itself, over before one can blink. */
		strike: () => bend(STRETCHED, 0.13, easeOut),
		/** Back inside the van. */
		tuck: async () => {
			await bend(SPRUNG, 0.22);
			await bend(TUCKED, 0.4);
			hip.visible = false;
		},
	};
};
