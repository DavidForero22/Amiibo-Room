import { Group, MeshStandardMaterial, PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { linear } from "../../engine/math";

const SIZE = { width: 1.5, height: 1.1 };

/** A night landscape hung from one nail. Tap it and it swings. */
export const picture = defineObject<{ frame: number }>((room, { x, y, z }, { frame }) => {
	const { materials, sound, tweens } = room;
	const { width, height } = SIZE;
	const canvas = materials.paint(300, 220, (context) => {
		const sky = context.createLinearGradient(0, 0, 0, 220);
		sky.addColorStop(0, "#1d3050");
		sky.addColorStop(1, "#c8745a");
		context.fillStyle = sky;
		context.fillRect(0, 0, 300, 220);
		context.fillStyle = "#f3dfae";
		context.beginPath();
		context.arc(214, 62, 24, 0, Math.PI * 2);
		context.fill();
		for (const [color, ground, wave] of [["#4a4a6a", 130, 34], ["#2f4a50", 160, 22], ["#1b2c30", 192, 12]] as const) {
			context.fillStyle = color;
			context.beginPath();
			context.moveTo(0, 220);
			for (let i = 0; i <= 300; i += 10) context.lineTo(i, ground + Math.sin(i / 38 + ground) * wave * 0.6);
			context.lineTo(300, 220);
			context.fill();
		}
	});
	const nail = new Group();
	nail.position.set(x, y + height / 2, z);
	room.group.add(nail);
	const hung = { parent: nail };
	const border = room.decor(materials.box(width, height, 0.08, 0.02), materials.matte(frame, { roughness: 0.55 }), [0, -height / 2, 0.04], hung);
	const view = room.decor(new PlaneGeometry(width - 0.2, height - 0.2), new MeshStandardMaterial({ map: canvas, roughness: 0.8 }), [0, -height / 2, 0.085], {
		...hung, castShadow: false,
	});
	return {
		label: "house.livingRoom.objects.picture",
		touch: [border, view],
		onTap: () => {
			sound.creak();
			void tweens.run(2.4, (t) => (nail.rotation.z = Math.sin(t * Math.PI * 7) * 0.3 * (1 - t) ** 2), linear);
		},
	};
});
