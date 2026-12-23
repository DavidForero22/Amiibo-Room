import { MeshStandardMaterial, PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween } from "../../engine/math";

/** It goes on towards the camera so its edge is never seen. */
const BEYOND = 12;
/** Side of the piece of carpet that is repeated. */
const PIECE = 4.5;

/** Wall-to-wall carpet with the loud print of every arcade. */
export const carpet = defineObject<{ base: string; print: readonly string[] }>((room, _at, { base, print }) => {
	const { left, right, back, front } = room.definition.bounds;
	const width = right - left;
	const depth = front - back + BEYOND;
	const pattern = room.materials.paint(512, 512, (context) => {
		context.fillStyle = base;
		context.fillRect(0, 0, 512, 512);
		context.lineWidth = 9;
		context.lineCap = "round";
		// A loose grid, kept away from the edges so the pieces match
		for (let i = 0; i < 25; i++) {
			const x = 51 + (i % 5) * 102 + randomBetween(-18, 18);
			const y = 51 + Math.floor(i / 5) * 102 + randomBetween(-18, 18);
			context.save();
			context.translate(x, y);
			context.rotate(randomBetween(0, Math.PI * 2));
			context.strokeStyle = context.fillStyle = print[i % print.length];
			context.beginPath();
			if (i % 3 === 0) {
				context.moveTo(-26, 0);
				context.bezierCurveTo(-12, -26, 12, 26, 26, 0);
				context.stroke();
			} else if (i % 3 === 1) {
				context.moveTo(0, -16);
				context.lineTo(15, 11);
				context.lineTo(-15, 11);
				context.fill();
			} else {
				context.arc(0, 0, 12, 0, Math.PI * 2);
				context.stroke();
			}
			context.restore();
		}
	}, [width / PIECE, depth / PIECE]);
	room.decor(
		new PlaneGeometry(width, depth).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: pattern, roughness: 1 }),
		[(left + right) / 2, 0.006, (back + front + BEYOND) / 2], { castShadow: false }
	);
	return {};
});
