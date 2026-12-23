import { ColliderDesc } from "@dimforge/rapier3d-compat";
import {
	BufferAttribute,
	CylinderGeometry,
	DoubleSide,
	ExtrudeGeometry,
	Group,
	Mesh,
	MeshStandardMaterial,
	PlaneGeometry,
	Shape,
	SRGBColorSpace,
	Texture,
	Vector2,
	type BufferGeometry,
	type Object3D,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ItemOptions } from "../Item";
import { FOOT_HEIGHT, type Cutout } from "./cutout";
import type { Figure } from "./figure";

/**
 * The look of every figure: its photo, untouched, inside a clear acrylic plate
 * on a round foot. Two draws each: the photo and the acrylic.
 */

const THICKNESS = 0.11;
const BEVEL = 0.014;

/** Opacity of each part of the acrylic, kept in the vertices so one material does it all. */
const CLARITY = { face: 0.05, edge: 0.5, foot: 0.34 };

const acrylicLook = {
	color: 0xeaf6ff,
	vertexColors: true,
	transparent: true,
	depthWrite: false,
	roughness: 0.08,
	envMapIntensity: 1.8,
};

/** The two finishes of the acrylic, shared by all the figures of a room. */
export const createAcrylic = () => ({
	clear: new MeshStandardMaterial({ ...acrylicLook, emissive: 0x9fc4d8, emissiveIntensity: 0.1 }),
	highlighted: new MeshStandardMaterial({ ...acrylicLook, emissive: 0xffb84a, emissiveIntensity: 1.6 }),
});

export type Acrylic = ReturnType<typeof createAcrylic>;

export interface FigureBody {
	mesh: Group;
	shapes: ColliderDesc[];
	options: ItemOptions;
}

export const buildFigure = (figure: Figure, cutout: Cutout, image: HTMLImageElement, acrylic: Acrylic): FigureBody => {
	const texture = new Texture(image);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 8;
	texture.needsUpdate = true;

	const { photo } = cutout;
	const sheet = new PlaneGeometry(photo.width, photo.height);
	sheet.translate(photo.left + photo.width / 2, photo.bottom + photo.height / 2, 0);
	const print = new MeshStandardMaterial({
		// Matte: a flat shiny photo would turn white in front of a lamp
		map: texture, alphaTest: 0.5, side: DoubleSide, roughness: 0.85, envMapIntensity: 0.6,
	});
	const picture = new Mesh(sheet, print);
	picture.castShadow = picture.receiveShadow = true;

	const clear = new Mesh(clearGeometry(cutout), acrylic.clear);
	clear.name = "acrylic";
	clear.renderOrder = 1;

	const mesh = new Group();
	mesh.add(picture, clear);

	return {
		mesh,
		shapes: colliders(cutout),
		options: {
			figure,
			foot: cutout.foot,
			radius: Math.min(Math.max(cutout.foot, cutout.halfWidth * 0.95), 0.62),
			height: cutout.height,
			onRemove: () => [sheet, print, texture, clear.geometry].forEach((part) => part.dispose()),
		},
	};
};

/** Lights up the acrylic of a figure, to show it is selected. */
export const highlight = (mesh: Group["children"][number], acrylic: Acrylic, on: boolean) => {
	const clear = mesh.getObjectByName("acrylic");
	if (clear instanceof Mesh) clear.material = on ? acrylic.highlighted : acrylic.clear;
};

/** Plate and foot in one geometry, with the opacity of each part painted on it. */
const clearGeometry = ({ outline, foot }: Cutout): BufferGeometry => {
	const points: Vector2[] = [];
	for (let i = 0; i < outline.length; i += 2) points.push(new Vector2(outline[i], outline[i + 1]));

	const plate = new ExtrudeGeometry(new Shape(points), {
		depth: THICKNESS - BEVEL * 2,
		bevelThickness: BEVEL,
		bevelSize: BEVEL,
		bevelOffset: -BEVEL,
		bevelSegments: 1,
		curveSegments: 1,
	});
	plate.translate(0, 0, -(THICKNESS - BEVEL * 2) / 2);
	const opacity = new Float32Array(plate.attributes.position.count).fill(CLARITY.edge);
	for (const { start, count, materialIndex } of plate.groups) {
		if (materialIndex === 0) opacity.fill(CLARITY.face, start, start + count);
	}
	paintOpacity(plate, (i) => opacity[i]);
	plate.clearGroups();

	const indexed = new CylinderGeometry(foot - 0.012, foot, FOOT_HEIGHT, 40);
	const disc = indexed.toNonIndexed();
	indexed.dispose();
	disc.translate(0, FOOT_HEIGHT / 2, 0);
	disc.clearGroups();
	paintOpacity(disc, () => CLARITY.foot);

	const whole = mergeGeometries([plate, disc]);
	plate.dispose();
	disc.dispose();
	return whole;
};

const paintOpacity = (geometry: BufferGeometry, opacityAt: (vertex: number) => number) => {
	const { count } = geometry.attributes.position;
	const colors = new Float32Array(count * 4).fill(1);
	for (let i = 0; i < count; i++) colors[i * 4 + 3] = opacityAt(i);
	geometry.setAttribute("color", new BufferAttribute(colors, 4));
};

/** A heavy foot under a light plate, so it wobbles before falling. */
const colliders = ({ outline, foot, height, halfWidth }: Cutout): ColliderDesc[] => {
	const hull: number[] = [];
	for (let i = 0; i < outline.length; i += 2) {
		for (const z of [-THICKNESS / 2, THICKNESS / 2]) hull.push(outline[i], outline[i + 1], z);
	}
	const plate =
		ColliderDesc.convexHull(new Float32Array(hull)) ??
		ColliderDesc.cuboid(halfWidth, height / 2, THICKNESS / 2).setTranslation(0, height / 2, 0);
	return [
		ColliderDesc.cylinder(FOOT_HEIGHT / 2, foot)
			.setTranslation(0, FOOT_HEIGHT / 2, 0).setDensity(14).setFriction(0.75).setRestitution(0.2),
		plate.setDensity(0.55).setFriction(0.45).setRestitution(0.34),
	];
};

/** The photo of a figure, to copy it somewhere else in the room. */
export const photoOf = (mesh: Object3D): HTMLImageElement | null => {
	const [picture] = mesh.children;
	return picture instanceof Mesh && picture.material instanceof MeshStandardMaterial
		? ((picture.material.map?.image as HTMLImageElement | undefined) ?? null)
		: null;
};
