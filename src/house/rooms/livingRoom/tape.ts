import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Mesh, MeshPhysicalMaterial, PlaneGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { randomBetween } from "../../engine/math";
import type { Film } from "./films";
import { SCREEN_SIZE } from "./films/film";
import { television } from "./television";

const SIZE = { width: 0.62, height: 0.13, depth: 0.56 };
/** Everything is painted on one picture, so that a tape costs a single draw call: the sticker, and under it the plastic. */
const PICTURE = { width: 256, height: 256, sticker: 210 };
const FRAME = 14;

interface TapeApi {
	item: Item;
	film: Film;
}

/** One of the films, to be put in the television. Its sticker is a moment of it. */
export const tape = defineObject<{ film: Film }, TapeApi>((room, at, { film }) => {
	const { materials } = room;
	const map = materials.paint(PICTURE.width, PICTURE.height, (context, width, height) => {
		const still = document.createElement("canvas");
		still.width = SCREEN_SIZE.width;
		still.height = SCREEN_SIZE.height;
		film.draw(still.getContext("2d")!, film.still, { isCalm: true, luck: 0, text: room.text });
		context.fillStyle = css(film.shell);
		context.fillRect(0, 0, width, height);
		context.fillStyle = css(film.sticker);
		context.fillRect(0, 0, width, PICTURE.sticker);
		context.drawImage(still, FRAME, FRAME, width - FRAME * 2, PICTURE.sticker - FRAME * 2);
	});

	const shell = paintFrom(materials.box(SIZE.width, SIZE.height, SIZE.depth, 0.03).clone(), [0.4, 0.05, 0.6, 0.1]);
	const sticker = paintFrom(new PlaneGeometry(0.48, 0.4), [0, 1 - PICTURE.sticker / PICTURE.height, 1, 1]);
	sticker.rotateX(-Math.PI / 2).translate(0, SIZE.height / 2 + 0.002, 0.03);
	// The only thing seen of it once it is in the slot
	const edge = paintFrom(new PlaneGeometry(0.44, 0.07), [0.1, 0.97, 0.9, 0.99]).translate(0, 0, SIZE.depth / 2 + 0.002);
	const parts = [shell, sticker, edge].map((part) => (part.index ? part.toNonIndexed() : part));
	const mesh = new Mesh(
		materials.keep(mergeGeometries(parts)),
		materials.keep(new MeshPhysicalMaterial({ map, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.7 }))
	);

	const item = room.loose(
		mesh, [ColliderDesc.cuboid(SIZE.width / 2, SIZE.height / 2, SIZE.depth / 2).setDensity(4).setFriction(0.8)],
		at, { kind: "tape", isFlat: true, radius: 0.36, height: SIZE.height }, randomBetween(-0.3, 0.3)
	);
	return {
		// Without `touch`: a tap makes it jump, like everything loose, and this is for the keyboard
		label: film.label,
		onTap: () => void room.get(television).insert(item),
		api: { item, film },
	};
});

const css = (color: number) => `#${color.toString(16).padStart(6, "0")}`;

/** Takes its colours from a rectangle of the picture. */
const paintFrom = <G extends BufferGeometry>(geometry: G, [left, bottom, right, top]: readonly [number, number, number, number]) => {
	const { uv } = geometry.attributes;
	for (let i = 0; i < uv.count; i++) {
		uv.setXY(i, left + uv.getX(i) * (right - left), bottom + uv.getY(i) * (top - bottom));
	}
	return geometry;
};
