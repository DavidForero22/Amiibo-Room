import { CircleGeometry, MeshBasicMaterial, type Vector3 } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import { lerp, vec } from "../../engine/math";
import { weather } from "../../objects/weather/weather";

/** The moon over the city, pale by day. @returns where it is. */
export const buildMoon = (room: LiveRoom): Vector3 => {
	const { materials } = room;
	const at = vec(-1.5, 16, -50);
	const moonlight = materials.keep(
		new MeshBasicMaterial({ map: materials.paint(256, 256, drawMoon), transparent: true, fog: false })
	);
	const disc = room.decor(new CircleGeometry(3.4, 48), moonlight, [at.x, at.y, at.z], { castShadow: false, receiveShadow: false, moves: true });
	disc.lookAt(0, 4, 14);

	const { mood } = room.get(weather);
	room.onFrame(() => {
		moonlight.opacity = lerp(0.35, 1, mood.night) * (1 - mood.cover * 0.55) * (1 - mood.mist * 0.6);
	});
	return at;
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
