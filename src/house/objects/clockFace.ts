import { CircleGeometry, Group, MeshStandardMaterial } from "three";
import type { LiveRoom } from "../engine/LiveRoom";
import type { Triple } from "../engine/math";

const INK = 0x2a1f1c;

/** Dial and hands. @returns what puts them at the real time, to call every frame. */
export const buildClockFace = (room: LiveRoom, [x, y, z]: Triple, radius: number, secondsColor: number) => {
	const { materials } = room;
	const face = materials.paint(256, 256, (context) => {
		context.fillStyle = "#efe3c8";
		context.fillRect(0, 0, 256, 256);
		context.translate(128, 128);
		context.fillStyle = "#2a1f1c";
		for (let hour = 0; hour < 12; hour++) {
			context.fillRect(-4, -112, 8, hour % 3 ? 16 : 30);
			context.rotate(Math.PI / 6);
		}
	});
	room.decor(new CircleGeometry(radius, 48), new MeshStandardMaterial({ map: face, roughness: 0.6 }), [x, y, z], { castShadow: false });

	/** Sizes are parts of the radius. */
	const hand = (length: number, width: number, depth: number, color = INK) => {
		const pivot = new Group();
		pivot.position.set(x, y, z + depth);
		room.group.add(pivot);
		room.decor(materials.box(width * radius, length * radius, 0.02, 0.005), materials.matte(color), [0, (length / 2 - 0.1) * radius, 0], {
			parent: pivot, castShadow: false,
		});
		return pivot;
	};
	const hours = hand(0.56, 0.1, 0.03);
	const minutes = hand(0.84, 0.06, 0.05);
	const seconds = hand(0.92, 0.032, 0.07, secondsColor);

	return () => {
		const now = new Date();
		const hour = (now.getHours() % 12) + now.getMinutes() / 60;
		hours.rotation.z = (-hour / 12) * Math.PI * 2;
		minutes.rotation.z = (-now.getMinutes() / 60) * Math.PI * 2;
		seconds.rotation.z = (-now.getSeconds() / 60) * Math.PI * 2;
	};
};
