import {
	CanvasTexture,
	CylinderGeometry,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	RepeatWrapping,
	SRGBColorSpace,
	type MeshPhysicalMaterialParameters,
	type MeshStandardMaterialParameters,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Disposable = { dispose: () => void };
export type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

/** Materials that differ only in colour share a finish, and can be drawn together. */
const withFinish = <M extends MeshStandardMaterial>(material: M, finish: string): M => {
	material.userData.finish = finish;
	return material;
};

/**
 * The materials, shapes and painted textures of one room. Asking twice for the
 * same thing returns the same object, and all of it is freed with the room.
 */
export class Materials {
	private readonly shared = new Map<string, Disposable>();
	private readonly owned = new Set<Disposable>();

	plastic(color: number, options: MeshPhysicalMaterialParameters = {}) {
		return this.once(`plastic ${color} ${JSON.stringify(options)}`, () =>
			withFinish(
				new MeshPhysicalMaterial({
					color, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.7, ...options,
				}),
				`plastic ${JSON.stringify(options)}`
			)
		);
	}

	matte(color: number, options: MeshStandardMaterialParameters = {}) {
		return this.once(`matte ${color} ${JSON.stringify(options)}`, () =>
			withFinish(
				new MeshStandardMaterial({ color, roughness: 0.85, envMapIntensity: 0.5, ...options }),
				`matte ${JSON.stringify(options)}`
			)
		);
	}

	/** A surface that gives light. Never shared: each switch dims its own. */
	glow(color: number, intensity: number) {
		return this.keep(new MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity }));
	}

	/** A texture drawn with canvas commands. */
	paint(width: number, height: number, draw: Paint, repeat?: [number, number]) {
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		draw(canvas.getContext("2d")!, width, height);
		const texture = this.keep(new CanvasTexture(canvas));
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 8;
		if (repeat) {
			texture.wrapS = texture.wrapT = RepeatWrapping;
			texture.repeat.set(...repeat);
		}
		return texture;
	}

	box(width: number, height: number, depth: number, radius = 0.06) {
		const safe = Math.min(radius, width / 2.01, height / 2.01, depth / 2.01);
		return this.once(`box ${width} ${height} ${depth} ${safe}`, () =>
			new RoundedBoxGeometry(width, height, depth, radius > 0.02 ? 3 : 1, safe)
		);
	}

	cylinder(top: number, bottom: number, height: number, segments = 40) {
		return this.once(`cylinder ${top} ${bottom} ${height} ${segments}`, () =>
			new CylinderGeometry(top, bottom, height, segments)
		);
	}

	/** Registers something made by hand so it is freed with the room. */
	keep<T extends Disposable>(thing: T): T {
		this.owned.add(thing);
		return thing;
	}

	dispose() {
		for (const thing of [...this.shared.values(), ...this.owned]) thing.dispose();
		this.shared.clear();
		this.owned.clear();
	}

	private once<T extends Disposable>(key: string, create: () => T): T {
		const known = this.shared.get(key);
		if (known) return known as T;
		const made = create();
		this.shared.set(key, made);
		return made;
	}
}
