import { BackSide, CylinderGeometry, HemisphereLight, MeshBasicMaterial, PointLight, RepeatWrapping } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";
import { drawBuildings } from "../../objects/weather/buildings";

const DISTANCE = 66;

/** The sky over the city, all around, and its glow on the terrace. */
export const night = defineObject((room) => {
	const { materials } = room;
	room.ambientLight(new HemisphereLight(0x8a94c4, 0x3a2c2c, 1.15));
	const front = room.ambientLight(new PointLight(0xffcf9a, 16, 20, 1.4));
	front.position.set(-2, 4.6, 6);

	const far = { castShadow: false, receiveShadow: false };
	const around = (from: number, height: number, map: ReturnType<typeof materials.paint>, times: number) => {
		map.wrapS = RepeatWrapping;
		map.repeat.x = times;
		room.decor(
			new CylinderGeometry(DISTANCE, DISTANCE, height, 48, 1, true), new MeshBasicMaterial({ map, side: BackSide, fog: false }),
			[0, from + height / 2, 0], far
		);
	};
	around(-24, 40, materials.paint(512, 384, drawCity), 5);
	around(16, 62, materials.paint(512, 512, drawStars), 5);
	return {};
});

const drawCity = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const sky = context.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, "#141a2c");
	sky.addColorStop(1, "#6b3a26");
	context.fillStyle = sky;
	context.fillRect(0, 0, width, height);
	drawBuildings(context, width, height);
};

const drawStars = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const sky = context.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, "#070a18");
	sky.addColorStop(1, "#141a2c");
	context.fillStyle = sky;
	context.fillRect(0, 0, width, height);
	for (let i = 0; i < 150; i++) {
		context.fillStyle = `rgba(230,236,255,${randomBetween(0.15, 0.9)})`;
		const size = randomBetween(0.6, 1.7);
		context.fillRect(randomBetween(0, width), randomBetween(0, height), size, size);
	}
};
