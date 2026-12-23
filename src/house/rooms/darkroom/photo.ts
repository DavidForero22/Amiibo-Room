import { DoubleSide, MeshStandardMaterial, PlaneGeometry, type Mesh, type Object3D } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import { randomBetween } from "../../engine/math";

export const PHOTO = { width: 0.72, height: 0.9 };
const [WIDTH, HEIGHT] = [144, 180];
const EDGE = 11;

/** Anything a canvas can copy. */
export type Subject = CanvasImageSource & { width: number; height: number };

/** A sheet of photographic paper. */
export interface Photo {
	mesh: Mesh;
	/** Shows a figure, or the house by night if there is none. `progress` goes from blank, 0, to clear, 1. */
	develop: (subject: Subject | null, progress: number) => void;
}

export const createPhoto = (room: LiveRoom, parent: Object3D): Photo => {
	const { materials } = room;
	let context!: CanvasRenderingContext2D;
	const map = materials.paint(WIDTH, HEIGHT, (canvas) => (context = canvas));
	const paper = new MeshStandardMaterial({ map, roughness: 0.6, side: DoubleSide });
	const mesh = room.decor(new PlaneGeometry(PHOTO.width, PHOTO.height), paper, [0, 0, 0], { parent, moves: true, castShadow: false });
	const develop: Photo["develop"] = (subject, progress) => {
		context.globalAlpha = 1;
		context.filter = "none";
		context.fillStyle = "#e9e2d2";
		context.fillRect(0, 0, WIDTH, HEIGHT);
		context.globalAlpha = progress;
		drawBackdrop(context);
		if (subject) {
			const scale = Math.min((WIDTH - EDGE * 4) / subject.width, (HEIGHT - EDGE * 4) / subject.height);
			const [wide, tall] = [subject.width * scale, subject.height * scale];
			context.filter = "grayscale(1) sepia(0.25) contrast(1.1)";
			context.drawImage(subject, (WIDTH - wide) / 2, HEIGHT - EDGE * 2 - tall, wide, tall);
		} else drawHouse(context);
		map.needsUpdate = true;
	};
	return { mesh, develop };
};

const drawBackdrop = (context: CanvasRenderingContext2D) => {
	const shade = context.createRadialGradient(WIDTH / 2, HEIGHT * 0.42, 8, WIDTH / 2, HEIGHT / 2, WIDTH * 0.8);
	shade.addColorStop(0, "#a39a8c");
	shade.addColorStop(1, "#3c3631");
	context.fillStyle = shade;
	context.fillRect(EDGE, EDGE, WIDTH - EDGE * 2, HEIGHT - EDGE * 2);
};

const drawHouse = (context: CanvasRenderingContext2D) => {
	context.fillStyle = "#e6dfd0";
	context.beginPath();
	context.arc(randomBetween(35, 110), 42, 11, 0, Math.PI * 2);
	context.fill();
	context.fillStyle = "#24201d";
	context.fillRect(EDGE, 140, WIDTH - EDGE * 2, 29);
	context.fillRect(42, 88, 60, 60);
	context.beginPath();
	context.moveTo(34, 90);
	context.lineTo(72, 60);
	context.lineTo(110, 90);
	context.fill();
	context.fillStyle = "#e6dfd0";
	for (const [x, y] of [[52, 98], [80, 98], [52, 120]]) context.fillRect(x, y, 11, 13);
};
