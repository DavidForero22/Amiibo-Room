import {
	Color,
	InstancedMesh,
	Matrix4,
	MeshBasicMaterial,
	MeshStandardMaterial,
	PlaneGeometry,
	SphereGeometry,
	type Group,
	type Object3D,
	type Vector3,
} from "three";
import type { ObjectParts } from "../engine/defineObject";
import type { LiveRoom } from "../engine/LiveRoom";
import { lerp } from "../engine/math";
import { DOOR_BULBS, type Side } from "../engine/passage";
import type { TextKey } from "../engine/text";

const OPEN_ANGLE = 1.75;
/** How far a door that was never crossed stands open. */
const AJAR_ANGLE = 0.32;
const BULB_OFF = new Color(0x4a3526);
const SIGN = { width: 1.5, height: 0.42 };

interface PassageLeaf {
	/** Turns the leaf: 0 is closed. */
	turn: (angle: number) => void;
	touch: Object3D[];
	/** A hidden door has none. */
	bulbs?: ReturnType<typeof buildBulbs>;
	/** In front of its middle, and which way the room is from there. */
	front: Vector3;
	inwards: Vector3;
	/** Where a figure waits while it is held over it. */
	dropPoint: Vector3;
	/** Where it disappears on the way to the other room. */
	beyond: Vector3;
	/** What a hidden door says while it is closed. It never names the room, nor shows that it can be opened. */
	secret?: TextKey;
}

/** What doors and trapdoors have in common: they lock, open, light up and let figures through. */
export const passageParts = (
	room: LiveRoom, side: Side, { turn, touch, bulbs, front, inwards, dropPoint, beyond, secret }: PassageLeaf
): ObjectParts => {
	const { sound, tweens } = room;
	let angle = 0;
	let isSwinging = false;
	const turnTo = async (goal: number, seconds: number) => {
		const from = angle;
		await tweens.run(seconds, (t) => turn((angle = lerp(from, goal, t))));
	};
	const swing = async (open: boolean) => {
		isSwinging = true;
		if (open) sound.creak();
		await turnTo(open ? OPEN_ANGLE : 0, 0.55);
		if (!open) sound.clunk();
		isSwinging = false;
	};
	const refuse = () => {
		const { isOpen, name, missing } = room.passage(side);
		room.notice(isOpen ? "house.say.full" : (secret ?? "house.say.locked"), { room: room.text(name), count: missing });
		sound.knock("wood", 5, "wood");
		void tweens.run(0.4, (t) => turn(Math.sin(t * Math.PI * 5) * 0.02 * (1 - t)));
	};

	let known = room.passage(side);
	const show = () => {
		bulbs?.show(known.isNew ? DOOR_BULBS : known.bulbs);
		if (!isSwinging) void turnTo(known.isNew && !secret ? AJAR_ANGLE : 0, 0.8);
	};
	show();
	room.doorways.set(side, { front, inwards, swing });

	return {
		label: known.label,
		touch,
		isLocked: () => !room.passage(side).isOpen,
		onTap: () => {
			if (room.passage(side).isOpen) return room.leaveBy(side);
			refuse();
			room.achieve("knockKnock");
		},
		dropPoint,
		onFigureDropped: (figure) => {
			const { isOpen, isFull } = room.passage(side);
			if (!isOpen || isFull) {
				refuse();
				return false;
			}
			const cross = async () => {
				await swing(true);
				await figure.flyTo(beyond, 0, { duration: 0.5, arc: 0.4 });
				// Picked up again halfway: it stays
				if (!figure.isHeld && !figure.isRemoved) room.sendFigure(figure, side);
				await swing(false);
			};
			figure.guide(true);
			void cross();
			return true;
		},
		onFrame: () => {
			if (known.isNew) bulbs?.pulse(room.time);
			const now = room.passage(side);
			if (now === known) return;
			const hasJustOpened = now.isOpen && !known.isOpen;
			known = now;
			show();
			if (!hasJustOpened || secret) return;
			sound.creak();
			sound.fanfare(392);
			room.notice("house.say.opened", { room: room.text(now.name) });
		},
	};
};

/** One for each step towards opening it. */
export const buildBulbs = (room: LiveRoom, [x, y, z]: [number, number, number], light: number) => {
	const { materials } = room;
	const mesh = new InstancedMesh(
		materials.keep(new SphereGeometry(0.055, 14, 10)), materials.keep(new MeshBasicMaterial()), DOOR_BULBS
	);
	for (let i = 0; i < DOOR_BULBS; i++) {
		mesh.setMatrixAt(i, new Matrix4().makeTranslation((i - (DOOR_BULBS - 1) / 2) * 0.27, 0, 0));
		mesh.setColorAt(i, BULB_OFF);
	}
	mesh.position.set(x, y, z);
	room.group.add(mesh);
	materials.keep({ dispose: () => mesh.dispose() });

	const on = new Color(light).multiplyScalar(2.4);
	const paint = (colorOf: (bulb: number) => Color) => {
		for (let i = 0; i < DOOR_BULBS; i++) mesh.setColorAt(i, colorOf(i));
		mesh.instanceColor!.needsUpdate = true;
	};
	return {
		show(lit: number | null) {
			mesh.visible = lit !== null;
			paint((i) => (i < (lit ?? 0) ? on : BULB_OFF));
		},
		pulse(time: number) {
			const level = 0.7 + Math.sin(time * 3) * 0.3;
			paint(() => on.clone().multiplyScalar(level));
		},
	};
};

/** Says where the door leads. */
export const buildSign = (room: LiveRoom, at: [number, number, number], text: string, parent: Group = room.group) => {
	const { materials } = room;
	const draw = (context: CanvasRenderingContext2D, width: number, height: number) => {
		context.fillStyle = "#2a1c1a";
		context.fillRect(0, 0, width, height);
		context.fillStyle = "#f3d9a8";
		context.textAlign = "center";
		context.textBaseline = "middle";
		context.font = '58px "DotGothic16", sans-serif';
		context.fillText(text.charAt(0).toUpperCase() + text.slice(1), width / 2, height / 2 + 2, width - 24);
	};
	const texture = materials.paint(384, 108, draw);
	// The page's font may still be on its way
	void document.fonts.load('58px "DotGothic16"').then(() => {
		draw((texture.image as HTMLCanvasElement).getContext("2d")!, 384, 108);
		texture.needsUpdate = true;
	});
	const face = new MeshStandardMaterial({
		map: texture, roughness: 0.8, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.35,
	});
	const [x, y, z] = at;
	room.decor(materials.box(SIGN.width + 0.1, SIGN.height + 0.1, 0.05, 0.02), materials.matte(0x2a1c1a), at, { parent });
	room.decor(new PlaneGeometry(SIGN.width, SIGN.height), face, [x, y, z + 0.03], { parent, castShadow: false });
};
