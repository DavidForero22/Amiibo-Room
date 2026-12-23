import {
	CircleGeometry, DoubleSide, InstancedMesh, MeshBasicMaterial, Object3D, RingGeometry, SphereGeometry, type Texture, type Vector3,
} from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import { lerp, randomBetween, vec } from "../../engine/math";
import { groupAt } from "../../objects/leaves";
import { weather } from "../../objects/weather/weather";

/** Something in the sky worth a look. */
export interface Sight {
	at: Vector3;
	/** How far to look from. */
	distance: number;
}

/** The moon, a planet with rings and a constellation nobody has named. The first shows from the terrace, pale by day. */
export const buildSights = (room: LiveRoom): readonly Sight[] => {
	const { materials } = room;
	const far = { castShadow: false, receiveShadow: false, moves: true };
	const shine = (color: { map: Texture } | { color: number }) => materials.keep(new MeshBasicMaterial({ ...color, transparent: true, fog: false }));

	const moon = vec(-1.5, 16, -50);
	const face = materials.paint(256, 256, drawMoon);
	const moonlight = shine({ map: face });
	const disc = room.decor(new CircleGeometry(3.4, 48), moonlight, [moon.x, moon.y, moon.z], far);
	disc.lookAt(0, 4, 14);

	const planet = vec(27, 34, -46);
	const body = groupAt(room, planet.x, planet.y, planet.z);
	const bands = shine({ map: materials.paint(64, 128, drawBands) });
	const rings = shine({ color: 0xc8a878 });
	rings.side = DoubleSide;
	room.decor(new SphereGeometry(1, 28, 20), bands, [0, 0, 0], { ...far, parent: body });
	room.decor(new RingGeometry(1.35, 2.1, 48).rotateX(-Math.PI / 2 + 0.25), rings, [0, 0, 0], { ...far, parent: body });
	body.rotation.z = 0.35;

	// A gamepad, for those who know how to look
	const pad = vec(2, 43, -48);
	const dots = [
		[-3, 0.6], [-2.4, 1.5], [-1, 1.35], [1, 1.35], [2.4, 1.5], [3, 0.6], [3.3, -1.1], [2.5, -1.6], [1.4, -0.4], [-1.4, -0.4], [-2.5, -1.6], [-3.3, -1.1],
	] as const;
	const extras = [[-1.9, 0.75], [-1.9, 0.25], [-2.15, 0.5], [-1.65, 0.5], [1.7, 0.4], [2.1, 0.7]] as const;
	const stars = [...dots, ...extras];
	const starlight = shine({ color: 0xffffff });
	const mesh = new InstancedMesh(materials.keep(new SphereGeometry(0.08, 8, 6)), starlight, stars.length + dots.length);
	const pose = new Object3D();
	stars.forEach(([x, y], i) => {
		pose.position.set(pad.x + x, pad.y + y, pad.z);
		pose.scale.setScalar(randomBetween(0.8, 1.5));
		pose.updateMatrix();
		mesh.setMatrixAt(i, pose.matrix);
	});
	dots.forEach(([x, y], i) => {
		const [nextX, nextY] = dots[(i + 1) % dots.length];
		pose.position.set(pad.x + (x + nextX) / 2, pad.y + (y + nextY) / 2, pad.z);
		pose.scale.set(Math.hypot(nextX - x, nextY - y) * 5, 0.13, 0.13);
		pose.rotation.z = Math.atan2(nextY - y, nextX - x);
		pose.updateMatrix();
		mesh.setMatrixAt(stars.length + i, pose.matrix);
	});
	mesh.frustumCulled = false;
	room.group.add(mesh);
	materials.keep({ dispose: () => mesh.dispose() });

	const { mood } = room.get(weather);
	room.onFrame(() => {
		moonlight.opacity = lerp(0.35, 1, mood.night) * (1 - mood.cover * 0.55) * (1 - mood.mist * 0.6);
		const isSeen = mood.night * (1 - mood.cover);
		for (const light of [bands, rings, starlight]) light.opacity = isSeen;
	});

	return [
		{ at: moon, distance: 13 },
		{ at: planet, distance: 9 },
		{ at: pad, distance: 14 },
	];
};

const drawMoon = (context: CanvasRenderingContext2D, size: number) => {
	const middle = size / 2;
	const light = context.createRadialGradient(middle * 0.8, middle * 0.8, 10, middle, middle, middle);
	light.addColorStop(0, "#fff3d2");
	light.addColorStop(1, "#d8c49a");
	context.fillStyle = light;
	context.beginPath();
	context.arc(middle, middle, middle - 2, 0, Math.PI * 2);
	context.fill();
	for (const [x, y, radius] of [[90, 80, 24], [160, 110, 16], [120, 165, 30], [185, 175, 12], [65, 140, 12], [150, 60, 9], [200, 130, 8]]) {
		for (const [color, scale, shift] of [["#c2ab80", 1, 0], ["#d2bd92", 0.82, 2]] as const) {
			context.fillStyle = color;
			context.beginPath();
			context.arc(x + shift, y + shift, radius * scale, 0, Math.PI * 2);
			context.fill();
		}
	}
};

const drawBands = (context: CanvasRenderingContext2D, width: number, height: number) => {
	["#d8a868", "#e6c48c", "#c88a58", "#e6c48c", "#d8a868", "#b87848", "#e0b87c", "#c88a58"].forEach((color, i) => {
		context.fillStyle = color;
		context.fillRect(0, (i * height) / 8, width, height / 8 + 1);
	});
};
