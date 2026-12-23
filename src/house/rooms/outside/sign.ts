import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Color, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import { vec } from "../../engine/math";
import { groupAt } from "../../objects/leaves";

const FACE = { width: 2.5, height: 1.3 };
const FRAME = { width: 2.96, height: 1.76, depth: 0.24 };
/** From the ground to the middle of the face. */
const HEIGHT = 1.95;
const FONT = '"DotGothic16", sans-serif';
const PIXELS = 256;

/** One bulb in three is bright, and they take turns. */
const TURN = 3;
const TURNS_PER_SECOND = 4;

interface SignOptions {
	/** Turns it towards who looks. */
	facing: number;
	frame: number;
	post: number;
	badge: number;
	light: number;
}

/** A roadside sign with bulbs running around it. Tap it to go up and read who made this. */
export const sign = defineObject<SignOptions>((room, at, { facing, frame, post, badge, light }) => {
	const { materials, sound, camera } = room;
	const stand = groupAt(room, at.x, at.y, at.z);
	stand.rotation.y = facing;
	stand.updateMatrixWorld();
	const part = { parent: stand };
	const flat = { parent: stand, castShadow: false };

	const wood = materials.matte(post, { roughness: 0.55 });
	for (const x of [-1, 1]) room.decor(materials.box(0.16, HEIGHT + 0.3, 0.16, 0.03), wood, [x, HEIGHT / 2 - 0.1, -0.08], part);
	const paint = materials.plastic(frame);
	const board = room.decor(materials.box(FRAME.width, FRAME.height, FRAME.depth, 0.1), paint, [0, HEIGHT, 0], part);
	const face = room.decor(
		new PlaneGeometry(FACE.width, FACE.height), buildFace(room), [0, HEIGHT, FRAME.depth / 2 + 0.005], flat
	);
	// Half hidden behind the frame
	const top = HEIGHT + FRAME.height / 2 + 0.16;
	const disc = room.decor(
		materials.cylinder(0.46, 0.46, 0.14, 40), materials.matte(badge), [0, top, -0.03], { ...part, rotation: [Math.PI / 2, 0, 0] }
	);
	const ink = materials.glow(0xfff1cf, 1);
	const front = 0.05;
	room.decor(materials.box(0.11, 0.24, 0.03, 0.01), ink, [0, top + 0.06, front], flat);
	room.decor(materials.box(0.11, 0.11, 0.03, 0.01), ink, [0, top + 0.3, front], flat);

	const middle = stand.localToWorld(vec(0, HEIGHT, 0));
	room.collider(ColliderDesc.cuboid(FRAME.width / 2, FRAME.height / 2, FRAME.depth / 2), middle.toArray(), stand.quaternion);
	for (const x of [-1, 1]) {
		room.collider(ColliderDesc.cuboid(0.08, HEIGHT / 2, 0.08), stand.localToWorld(vec(x, HEIGHT / 2, -0.08)).toArray(), stand.quaternion);
	}
	// From here the sheet of the page covers the sign: src/styles/house-about.css
	const readerAt = (distance: number) => stand.localToWorld(vec(0, HEIGHT, distance));

	const bulbs = buildBulbs(room, light);
	stand.add(bulbs.mesh);
	let shown = -1;

	return {
		label: "house.outside.objects.sign",
		touch: [board, face, disc],
		onTap: () => {
			sound.whoosh(10);
			void room.openScreen("about", () => camera.moveTo(readerAt(camera.slides ? 6.2 : 4.4), middle, 0.9));
		},
		onFrame: () => {
			const turn = room.tweens.reducedMotion ? 0 : Math.floor(room.time * TURNS_PER_SECOND) % TURN;
			if (turn === shown) return;
			shown = turn;
			bulbs.light(turn);
		},
	};
});

/** The lit face, with its name in the language of the page. */
const buildFace = (room: LiveRoom) => {
	const title = room.text("house.about.title");
	const width = FACE.width * PIXELS;
	const height = FACE.height * PIXELS;
	const draw = (context: CanvasRenderingContext2D) => {
		context.fillStyle = "#fbeccb";
		context.fillRect(0, 0, width, height);
		context.textAlign = "center";
		context.textBaseline = "middle";
		context.fillStyle = context.strokeStyle = "#7d1b10";
		context.lineWidth = 7;
		context.font = `132px ${FONT}`;
		context.fillText(title, width / 2, height * 0.34, width - 60);
		context.strokeText(title, width / 2, height * 0.34, width - 60);
		context.fillRect(0, height * 0.64, width, height * 0.36);
		context.fillStyle = "#fbeccb";
		context.font = `72px ${FONT}`;
		context.fillText("Amiibo Room", width / 2, height * 0.825, width - 50);
	};
	const texture = room.materials.paint(width, height, draw);
	// The page's font may still be on its way
	void document.fonts.load(`132px ${FONT}`).then(() => {
		draw((texture.image as HTMLCanvasElement).getContext("2d")!);
		texture.needsUpdate = true;
	});
	return new MeshStandardMaterial({
		map: texture, color: 0x8c8c8c, roughness: 0.8, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.3,
	});
};

/** Bulbs all around the frame, drawn at once. */
const buildBulbs = (room: LiveRoom, color: number) => {
	const { materials } = room;
	const across = (FRAME.width + FACE.width) / 4;
	const up = (FRAME.height + FACE.height) / 4;
	const spots: [number, number][] = [];
	const [columns, rows] = [12, 6];
	for (let i = 0; i < columns; i++) spots.push([-across + (2 * across * i) / columns, up]);
	for (let i = 0; i < rows; i++) spots.push([across, up - (2 * up * i) / rows]);
	for (let i = 0; i < columns; i++) spots.push([across - (2 * across * i) / columns, -up]);
	for (let i = 0; i < rows; i++) spots.push([-across, -up + (2 * up * i) / rows]);

	const mesh = new InstancedMesh(materials.keep(new SphereGeometry(0.062, 12, 8)), materials.keep(new MeshBasicMaterial()), spots.length);
	materials.keep({ dispose: () => mesh.dispose() });
	spots.forEach(([x, y], i) => mesh.setMatrixAt(i, new Matrix4().makeTranslation(x, HEIGHT + y, FRAME.depth / 2 + 0.02)));
	const bright = new Color(color).multiplyScalar(2.6);
	const dim = new Color(color).multiplyScalar(0.75);
	return {
		mesh,
		light(turn: number) {
			spots.forEach((_, i) => mesh.setColorAt(i, i % TURN === turn ? bright : dim));
			mesh.instanceColor!.needsUpdate = true;
		},
	};
};
