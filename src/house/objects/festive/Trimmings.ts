import {
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	Color,
	Euler,
	Matrix4,
	MeshBasicMaterial,
	Quaternion,
	TubeGeometry,
	Vector3,
	type Object3D,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { LiveRoom } from "../../engine/LiveRoom";
import { vec, type Triple } from "../../engine/math";

export interface Pose {
	rotation?: Triple;
	scale?: number | Triple;
}

/** One colour, or one for each face, given its middle before it is placed. */
type Paint = number | ((middle: Vector3) => number);
/** One colour, or one for each corner. */
type Shine = number | ((corner: Vector3) => number);

/** Like the timber of the furniture. Sharing its finish, ornaments are drawn along with it, for free. */
const FINISH = { roughness: 0.55 };

const poseMatrix = ([x, y, z]: Triple, { rotation = [0, 0, 0], scale = 1 }: Pose) =>
	new Matrix4().compose(
		vec(x, y, z),
		new Quaternion().setFromEuler(new Euler(...rotation)),
		typeof scale === "number" ? vec(scale, scale, scale) : vec(...scale)
	);

/**
 * Gathers the many small pieces of the ornaments and hangs them as a few
 * meshes. They have no body: figures go through them.
 */
export class Trimmings {
	private readonly room: LiveRoom;
	private readonly parent: Object3D;
	private readonly solids = new Map<number, BufferGeometry[]>();
	private readonly lights: BufferGeometry[] = [];
	private frame = new Matrix4();

	constructor(room: LiveRoom, parent: Object3D = room.group) {
		this.room = room;
		this.parent = parent;
	}

	add(geometry: BufferGeometry, paint: Paint, at: Triple = [0, 0, 0], pose: Pose = {}) {
		const pieces = typeof paint === "number" ? new Map([[paint, separate(geometry)]]) : splitByColor(separate(geometry), paint);
		for (const [color, piece] of pieces) {
			piece.applyMatrix4(poseMatrix(at, pose).premultiply(this.frame));
			this.solids.set(color, [...(this.solids.get(color) ?? []), piece]);
		}
	}

	/** Something that gives light, though it does not light up what is around. */
	shine(geometry: BufferGeometry, light: Shine, strength: number, at: Triple = [0, 0, 0], pose: Pose = {}) {
		const piece = separate(geometry);
		const { position } = piece.attributes;
		const colors = new Float32Array(position.count * 3);
		const corner = vec();
		const color = new Color();
		for (let i = 0; i < position.count; i++) {
			color.set(typeof light === "number" ? light : light(corner.fromBufferAttribute(position, i))).multiplyScalar(strength);
			color.toArray(colors, i * 3);
		}
		piece.setAttribute("color", new BufferAttribute(colors, 3));
		this.lights.push(piece.applyMatrix4(poseMatrix(at, pose).premultiply(this.frame)));
	}

	tube(points: readonly Vector3[], radius: number, color: number, segments = points.length * 3) {
		this.add(new TubeGeometry(new CatmullRomCurve3([...points]), segments, radius, 5), color);
	}

	/** What is added inside `build` is placed, turned and sized together. */
	group(at: Triple, pose: Pose, build: () => void) {
		const before = this.frame;
		this.frame = before.clone().multiply(poseMatrix(at, pose));
		build();
		this.frame = before;
	}

	/** Puts everything up. @returns the solid pieces, for what can be touched. */
	hang({ castShadow = true } = {}) {
		const { room, parent } = this;
		const meshes = [...this.solids].map(([color, pieces]) =>
			room.decor(mergeGeometries(pieces), room.materials.matte(color, FINISH), [0, 0, 0], { parent, castShadow })
		);
		if (this.lights.length) {
			const glow = new MeshBasicMaterial({ vertexColors: true });
			room.decor(mergeGeometries(this.lights), glow, [0, 0, 0], { parent, castShadow: false, receiveShadow: false });
			// They go out with everything else when the power does
			room.onFrame(() => glow.color.setScalar(room.power));
		}
		return meshes;
	}
}

/** A copy where no two faces share corners, with the same data in all of them so that they can be joined. */
const separate = (geometry: BufferGeometry) => {
	const piece = geometry.index ? geometry.toNonIndexed() : geometry.clone();
	piece.clearGroups();
	return piece;
};

const splitByColor = (geometry: BufferGeometry, paint: (middle: Vector3) => number) => {
	const { position } = geometry.attributes;
	const faces = new Map<number, number[]>();
	const middle = vec();
	const corner = vec();
	for (let i = 0; i < position.count; i += 3) {
		middle.set(0, 0, 0);
		for (let j = 0; j < 3; j++) middle.add(corner.fromBufferAttribute(position, i + j));
		const color = paint(middle.divideScalar(3));
		faces.set(color, [...(faces.get(color) ?? []), i]);
	}
	return new Map([...faces].map(([color, starts]) => {
		const piece = new BufferGeometry();
		for (const [name, attribute] of Object.entries(geometry.attributes)) {
			const { itemSize } = attribute;
			const values = new Float32Array(starts.length * 3 * itemSize);
			starts.forEach((start, i) => values.set(attribute.array.slice(start * itemSize, (start + 3) * itemSize), i * 3 * itemSize));
			piece.setAttribute(name, new BufferAttribute(values, itemSize));
		}
		return [color, piece] as const;
	}));
};
