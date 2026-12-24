import { clamp, lerp, type Easing } from "../../../engine/math";
import type { Context } from "./film";
import { line, oval, place, shape, smooth, span, TURN } from "./ink";

/** Everybody in the films: a body with joints, whose feet stay where they are put. The floor is at 0, 0. */

type Hand = readonly [angle: number, reach: number];
type Foot = readonly [x: number, y: number, turn: number];

/** In profile, "far" is the side away from the person watching; from the front, the left of the screen. */
export interface Pose {
	hip: readonly [x: number, y: number];
	lean: number;
	nod: number;
	farHand: Hand;
	nearHand: Hand;
	farFoot: Foot;
	nearFoot: Foot;
}

type Draw = (context: Context) => void;

export interface Look {
	/** From the front, or from behind without a face, instead of in profile looking right. */
	isFrontal?: boolean;
	top: string;
	legs?: string;
	skin?: string;
	shoe?: string;
	sleeve?: string;
	/** Of the arm and the leg away from the person watching. */
	far?: string;
	coat?: string;
	legWarmers?: string;
	hasRobe?: boolean;
	hasNoFace?: boolean;
	mood?: "happy" | "worried" | "stern";
	isBlinking?: boolean;
	/** Where the eyes look, sideways. */
	gaze?: number;
	/** How far the wind has blown the coat. */
	wind?: number;
	/** Over the body, behind the head, over the face and on top of it all. */
	dress?: Draw;
	hair?: Draw;
	fringe?: Draw;
	hat?: Draw | null;
	/** What the near hand is holding. */
	holds?: Draw | null;
}

const LEG = 12.5;
const ARM = 9.2;
const BACK = 17;
const INK = "#1a1010";

type LooseFoot = readonly [x: number, y: number, turn?: number];

export const pose = (hip: Pose["hip"], lean: number, nod: number, farHand: Hand, nearHand: Hand, far: LooseFoot, near: LooseFoot): Pose => ({
	hip, lean, nod, farHand, nearHand,
	farFoot: [far[0], far[1], far[2] ?? 0],
	nearFoot: [near[0], near[1], near[2] ?? 0],
});

export const blend = (from: Pose, to: Pose, amount: number): Pose => {
	const mix = <T extends readonly number[]>(a: T, b: T) => a.map((value, i) => lerp(value, b[i], amount)) as unknown as T;
	return {
		hip: mix(from.hip, to.hip),
		lean: lerp(from.lean, to.lean, amount),
		nod: lerp(from.nod, to.nod, amount),
		farHand: mix(from.farHand, to.farHand),
		nearHand: mix(from.nearHand, to.nearHand),
		farFoot: mix(from.farFoot, to.farFoot),
		nearFoot: mix(from.nearFoot, to.nearFoot),
	};
};

/** Goes from pose to pose, each at its time. */
export const act = (time: number, poses: readonly (readonly [time: number, pose: Pose, ease?: Easing])[]): Pose => {
	if (time <= poses[0][0]) return poses[0][1];
	for (let i = 1; i < poses.length; i++) {
		const [from, start] = poses[i - 1];
		const [to, end, ease = smooth] = poses[i];
		if (time < to) return blend(start, end, ease(span(time, from, to)));
	}
	return poses[poses.length - 1][1];
};

/** Step by step and without sliding. `distance` is what has been walked, in the units of the body. */
export const walk = (distance: number, step = 17, lean = 0.05): Pose => {
	const onFloor = 0.58;
	const turn = distance / (step / onFloor);
	const foot = (at: number): Foot => {
		const along = ((at % 1) + 1) % 1;
		if (along < onFloor) return [step * (0.5 - along / onFloor), -2, Math.max(0, along - 0.46) * 3];
		const swing = (along - onFloor) / (1 - onFloor);
		return [lerp(-step / 2, step / 2, smooth(swing)), -2 - Math.sin(swing * Math.PI) * 4.4, lerp(0.5, -0.25, swing)];
	};
	const swing = Math.cos(turn * TURN) * 0.45;
	return pose([0, -25 + Math.cos(turn * TURN * 2) * 0.7], lean, 0, [swing, 0.93], [-swing, 0.93], foot(turn), foot(turn + 0.5));
};

/** Where the knee or the elbow goes, and where the foot or the hand gets to. */
const bend = (x: number, y: number, toX: number, toY: number, length: number, direction: number) => {
	let across = toX - x;
	let down = toY - y;
	let distance = Math.hypot(across, down) || 0.01;
	const most = length * 2 - 0.02;
	if (distance > most) {
		across *= most / distance;
		down *= most / distance;
		distance = most;
	}
	const height = Math.sqrt(length ** 2 - distance ** 2 / 4) * direction;
	return {
		joint: [x + across / 2 - (down * height) / distance, y + down / 2 + (across * height) / distance] as const,
		end: [x + across, y + down] as const,
	};
};

const drawFace = (context: Context, { isFrontal, isBlinking, mood = "happy", gaze = 0, skin = "#f0c9a0" }: Look) => {
	if (!isFrontal) {
		oval(context, 4.6, -10, 1, 1.5, INK);
		oval(context, 8, -8.4, 1.4, 1.2, skin);
		return;
	}
	for (const side of [-1, 1]) {
		if (mood === "worried") {
			oval(context, side * 2.8, -9.6, 2, isBlinking ? 0.3 : 2.4, "#fff");
			oval(context, side * 2.8 + gaze, -9.4, 0.95, isBlinking ? 0.3 : 1.2, INK);
			line(context, "#5a2a1a", 1.1, side * 1.4, -13.6, side * 4.6, -12.1);
			continue;
		}
		oval(context, side * 2.7, -10, 1, isBlinking ? 0.3 : 1.4, INK);
		if (mood === "stern") line(context, INK, 1.2, side * 1.2, -11.6, side * 4.6, -13);
	}
	if (mood === "stern") return line(context, "#5a2018", 1.1, -2, -5.4, 2, -5.4);
	context.strokeStyle = "#a8322a";
	context.lineWidth = 1.1;
	context.beginPath();
	if (mood === "worried") context.arc(0, -3.2, 2.3, Math.PI * 1.15, Math.PI * 1.85);
	else context.arc(0, -8, 2.7, 0.35, Math.PI - 0.35);
	context.stroke();
};

/** `facing` is 1 looking right and -1 looking left; in between, it is turning round. */
export const drawPerson = (context: Context, x: number, y: number, size: number, facing: number, now: Pose, look: Look) => {
	const { isFrontal = false, top, legs = top, skin = "#f0c9a0", shoe = "#1a1210", sleeve = top, hasRobe = false, wind = 0 } = look;
	const [hipX, hipY] = now.hip;
	const [leanX, leanY] = [Math.sin(now.lean), Math.cos(now.lean)];
	const hipGap = isFrontal ? 3.4 : 0.8;
	const shoulderGap = isFrontal ? 6 : 1.4;

	const drawLeg = (foot: Foot, side: number, color: string) => {
		const fromX = hipX + side * hipGap;
		const { joint, end } = bend(fromX, hipY, foot[0], foot[1], LEG, isFrontal ? -side : -1);
		let [kneeX, kneeY] = joint;
		const [footX, footY] = end;
		if (isFrontal) {
			// The knee bends towards the person watching: it hardly opens, and with the foot up it is seen higher
			const raised = clamp((-foot[1] - 5) / 11, 0, 1);
			kneeX = lerp((fromX + footX) / 2, kneeX, lerp(0.34, 0.5, raised));
			kneeY -= raised * 3;
		}
		if (hasRobe) {
			shape(context, color, fromX - 4.5, hipY - 2, fromX + 4.5, hipY - 2, kneeX + 5.5, kneeY, footX + 5.5, footY - 1, footX - 6, footY - 1, kneeX - 4.5, kneeY);
			line(context, shoe, 2.6, footX - 2, footY + 0.6, footX + 4, footY + 0.6);
			return;
		}
		line(context, color, 6.4, fromX, hipY, kneeX, kneeY);
		line(context, color, 5, kneeX, kneeY, footX, footY - 1);
		if (look.legWarmers) line(context, look.legWarmers, 6.6, lerp(kneeX, footX, 0.55), lerp(kneeY, footY, 0.55), footX, footY - 2.4);
		place(context, footX, footY, 1, foot[2], () => {
			const heel = -2.8 + Math.min(0, isFrontal ? side * 0.7 * 2.4 : 0);
			context.fillStyle = shoe;
			context.beginPath();
			context.roundRect(heel, -3, 8, 4.4, 2);
			context.fill();
		});
	};

	/** @returns where the hand is and where it points. */
	const drawArm = ([angle, reach]: Hand, side: number, color: string) => {
		const across = side * shoulderGap;
		const shoulderX = hipX + leanX * BACK + leanY * across;
		const shoulderY = hipY - leanY * BACK + leanX * across + 2;
		const length = reach * ARM * 2;
		const [outX, outY] = [Math.sin(angle) * (isFrontal ? side : 1) * length, Math.cos(angle) * length];
		const elbow = !isFrontal ? 1 : angle < 1.9 ? -side : side;
		const { joint, end } = bend(
			shoulderX, shoulderY, shoulderX + outX * leanY - outY * leanX, shoulderY + outX * leanX + outY * leanY, ARM, elbow
		);
		line(context, color, hasRobe ? 6 : 4.8, shoulderX, shoulderY, ...joint);
		line(context, hasRobe || sleeve === top ? color : sleeve, hasRobe ? 5 : 4, ...joint, ...end);
		oval(context, end[0], end[1], 2.5, 2.5, skin);
		return { x: end[0], y: end[1], turn: Math.atan2(end[1] - joint[1], end[0] - joint[0]) };
	};

	context.save();
	context.translate(x, y);
	context.scale(size * facing, size);
	if (!isFrontal) drawArm(now.farHand, -1, look.far ?? top);
	drawLeg(now.farFoot, -1, look.far ?? legs);
	drawLeg(now.nearFoot, 1, legs);
	if (look.coat) {
		const blown = Math.sin(wind) * 2.4;
		const back = leanX * 8;
		shape(
			context, look.coat, hipX - 5.5, hipY - 6, hipX + 3.5, hipY - 6, hipX + 4, hipY + 5,
			hipX - 3 - back, hipY + 12 + blown * 0.4, hipX - 11 - blown - back, hipY + 13 - blown * 0.6
		);
	}
	place(context, hipX, hipY, 1, now.lean, () => {
		if (isFrontal) shape(context, top, -5, 2, 5, 2, 4.4, -7, 8, -BACK - 0.5, -8, -BACK - 0.5, -4.4, -7);
		else {
			context.fillStyle = top;
			context.beginPath();
			context.roundRect(-5, -BACK - 1, 10, BACK + 3, 4);
			context.fill();
		}
		look.dress?.(context);
		place(context, 0, -BACK, 1, now.nod, () => {
			line(context, skin, 4, 0, 0, 0, -4);
			look.hair?.(context);
			oval(context, isFrontal ? 0 : 0.8, -9.5, 7, 7.6, skin);
			if (!look.hasNoFace) drawFace(context, look);
			look.fringe?.(context);
			look.hat?.(context);
		});
	});
	if (isFrontal) {
		drawArm(now.farHand, -1, sleeve);
		drawArm(now.nearHand, 1, sleeve);
	} else {
		const hand = drawArm(now.nearHand, 1, top);
		if (look.holds) place(context, hand.x, hand.y, 1, hand.turn, () => look.holds!(context));
	}
	context.restore();
};
