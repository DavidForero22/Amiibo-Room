import { MeshBasicMaterial, PlaneGeometry, PointLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { approach } from "../../engine/math";
import { bathtub } from "./bathtub";

const SIZE = { width: 2.7, height: 2.2 };
const CANVAS = { width: 320, height: 260 };
const DRAW_SECONDS = 1.3;
/** Seconds the drawing lasts before the glass clears. */
const LASTS = 7;

/** Drawn with one finger: points from 0 to 1, a line for each stroke. */
type Stroke = readonly (readonly [number, number])[];

const arc = (x: number, y: number, radius: number, from: number, to: number): Stroke =>
	Array.from({ length: 25 }, (_, i) => {
		const angle = from + ((to - from) * i) / 24;
		return [x + Math.cos(angle) * radius * (CANVAS.height / CANVAS.width), y + Math.sin(angle) * radius] as const;
	});

const DRAWINGS: readonly (readonly Stroke[])[] = [
	[arc(0.5, 0.5, 0.36, 0, Math.PI * 2), [[0.42, 0.36], [0.42, 0.46]], [[0.58, 0.36], [0.58, 0.46]], arc(0.5, 0.54, 0.2, 0.3, Math.PI - 0.3)],
	[Array.from({ length: 6 }, (_, i) => {
		const angle = -Math.PI / 2 + (i * Math.PI * 4) / 5;
		return [0.5 + Math.cos(angle) * 0.32, 0.53 + Math.sin(angle) * 0.4] as const;
	})],
	[Array.from({ length: 33 }, (_, i) => {
		const t = (i / 32) * Math.PI * 2;
		const up = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
		return [0.5 + 0.017 * 16 * Math.sin(t) ** 3, 0.48 - up * 0.023] as const;
	})],
];

interface MirrorOptions {
	frame: number;
	light: number;
	litAt: number;
}

interface MirrorApi {
	/** Somebody has drawn on the mist and it is still there. */
	isDrawnOn: () => boolean;
}

/** It mists up with the bath. Tap it and a finger draws on the mist. `at` is its middle, on the wall. */
export const mirror = defineObject<MirrorOptions, MirrorApi>((room, at, { frame, light, litAt }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const { width, height } = SIZE;
	const label = "house.bathroom.objects.mirror";

	room.decor(materials.box(width + 0.2, height + 0.2, 0.1, 0.05), materials.plastic(frame, { metalness: 0.5 }), [x, y, z + 0.05]);
	// The reflection is painted: a dim room with a lamp in it
	const picture = materials.paint(CANVAS.width, CANVAS.height, (context, across, down) => {
		const room = context.createLinearGradient(0, 0, across, down);
		room.addColorStop(0, "#3d5f66");
		room.addColorStop(0.5, "#22383f");
		room.addColorStop(1, "#182a30");
		context.fillStyle = room;
		context.fillRect(0, 0, across, down);
		context.fillStyle = "rgba(220,240,240,0.09)";
		for (const [from, thick] of [[60, 46], [130, 16]]) {
			context.beginPath();
			context.moveTo(from + 90, 0);
			context.lineTo(from + 90 + thick, 0);
			context.lineTo(from - 60 + thick, down);
			context.lineTo(from - 60, down);
			context.fill();
		}
	});
	const glass = room.decor(new PlaneGeometry(width, height), new MeshBasicMaterial({ map: picture }), [x, y, z + 0.105], { castShadow: false });

	const mist = materials.paint(CANVAS.width, CANVAS.height, () => {});
	const canvas = (mist.image as HTMLCanvasElement).getContext("2d")!;
	const veil = new MeshBasicMaterial({ map: mist, transparent: true, opacity: 0, depthWrite: false });
	room.decor(new PlaneGeometry(width, height), veil, [x, y, z + 0.11], { castShadow: false, receiveShadow: false, moves: true });
	const breathe = () => {
		canvas.globalCompositeOperation = "source-over";
		canvas.clearRect(0, 0, CANVAS.width, CANVAS.height);
		canvas.fillStyle = "rgba(178,202,202,0.85)";
		canvas.fillRect(0, 0, CANVAS.width, CANVAS.height);
		mist.needsUpdate = true;
	};
	breathe();

	const bar = materials.glow(light, 2.6);
	for (const side of [-1, 1]) {
		room.decor(materials.box(0.12, height - 0.3, 0.12, 0.05), bar, [x + side * (width / 2 + 0.28), y, z + 0.12], { castShadow: false });
	}
	const lamp = new PointLight(light, 5, 8, 1.5);
	lamp.position.set(x, y, z + 2.6);
	room.lamp({ lights: [lamp], glows: [bar], litAt, label });

	let next = 0;
	let isDrawing = false;
	let lastsUntil = 0;
	const isDrawnOn = () => isDrawing || room.time < lastsUntil;
	const draw = async (strokes: readonly Stroke[]) => {
		isDrawing = true;
		breathe();
		sound.fizz(0.06, 0.7);
		await tweens.wait(0.5);
		canvas.globalCompositeOperation = "destination-out";
		canvas.lineWidth = 15;
		canvas.lineCap = canvas.lineJoin = "round";
		for (const stroke of strokes) {
			sound.whoosh(3);
			let done = 0;
			await tweens.run(DRAW_SECONDS / strokes.length, (t) => {
				const upTo = Math.ceil(t * (stroke.length - 1));
				canvas.beginPath();
				stroke.slice(done, upTo + 1).forEach(([across, down]) => canvas.lineTo(across * CANVAS.width, down * CANVAS.height));
				canvas.stroke();
				done = upTo;
				mist.needsUpdate = true;
			});
		}
		lastsUntil = room.time + LASTS;
		isDrawing = false;
	};

	return {
		label,
		touch: [glass],
		onTap: () => {
			if (!isDrawing) void draw(DRAWINGS[next++ % DRAWINGS.length]);
		},
		onFrame: (dt) => {
			const isMisty = isDrawnOn() || room.get(bathtub).isRunning();
			veil.opacity = approach(veil.opacity, isMisty ? 1 : 0, isMisty ? 2.4 : 0.7, dt);
		},
		api: { isDrawnOn },
	};
});
