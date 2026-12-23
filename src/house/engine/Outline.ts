import {
	Color,
	DoubleSide,
	InstancedMesh,
	Material,
	Mesh,
	MeshBasicMaterial,
	Scene,
	ShaderMaterial,
	Vector2,
	WebGLRenderTarget,
	type Camera,
	type Object3D,
	type WebGLRenderer,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import type { Item } from "./Item";
import { clamp, smoothstep } from "./math";

/** Something the pointer can act on. */
export interface Touchable {
	/** What is outlined. */
	parts: readonly Mesh[];
	/** It is there, but the collection is still too small for it. */
	isLocked: () => boolean;
}

const READY = new Color(0x4aa8ff);
const LOCKED = new Color(0xa3a3a3);
/** Thickness, in pixels of the page. */
const WIDTH = 3;
/** Seconds to appear or go away. */
const FADE = 0.28;
/** How fast it goes from grey to blue if the thing starts working. */
const TINT_SPEED = 10;

interface Trace {
	target: Touchable;
	scene: Scene;
	/** Each part and its white copy. */
	copies: [Mesh, Mesh][];
	color: Color;
	/** From 0, not there, to 1. */
	level: number;
}

/**
 * Line around what is under the pointer. It is drawn over the finished picture,
 * so neither the lights nor the bloom change its colour. The one that is left
 * fades out while the next one fades in.
 */
export class Outline {
	private readonly renderer: WebGLRenderer;
	private readonly mask = new WebGLRenderTarget(1, 1, { samples: 4, depthBuffer: false });
	private readonly white = new MeshBasicMaterial({
		side: DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, fog: false,
	});
	private readonly line = new ShaderMaterial({
		uniforms: {
			mask: { value: this.mask.texture }, reach: { value: new Vector2() }, color: { value: new Color() }, level: { value: 0 },
		},
		vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
	});
	private readonly quad = new FullScreenQuad(this.line);
	private readonly size = new Vector2();
	private traces: Trace[] = [];
	private current: Touchable | null = null;

	constructor(renderer: WebGLRenderer) {
		this.renderer = renderer;
	}

	/** Moves the line to something else, or takes it away. */
	point(target: Touchable | null) {
		if (target?.parts[0] === this.current?.parts[0]) return;
		this.current = target;
		if (target && !this.traces.some((trace) => this.isCurrent(trace))) this.traces.push(this.trace(target));
	}

	/** @returns true while a line is appearing or going away. */
	update(dt: number) {
		let isChanging = false;
		for (const trace of this.traces) {
			const goal = this.isCurrent(trace) ? 1 : 0;
			trace.level = clamp(trace.level + (goal ? dt : -dt) / FADE, 0, 1);
			trace.color.lerp(colorOf(trace.target), 1 - Math.exp(-TINT_SPEED * dt));
			if (trace.level !== goal) isChanging = true;
		}
		this.traces = this.traces.filter((trace) => trace.level > 0 || this.isCurrent(trace));
		return isChanging;
	}

	/** Over what is already on the screen. */
	draw(camera: Camera) {
		if (!this.traces.length) return;
		const { renderer, mask, line, size } = this;
		renderer.getDrawingBufferSize(size);
		mask.setSize(size.x, size.y);
		const reach = WIDTH * renderer.getPixelRatio();
		line.uniforms.reach.value.set(reach / size.x, reach / size.y);

		for (const { scene, copies, color, level } of this.traces) {
			for (const [part, copy] of copies) {
				copy.visible = isInSight(part);
				copy.matrixWorld.copy(part.matrixWorld);
			}
			renderer.setRenderTarget(mask);
			renderer.clear();
			renderer.render(scene, camera);
			renderer.setRenderTarget(null);
			line.uniforms.color.value.copy(color);
			line.uniforms.level.value = smoothstep(level, 0, 1);
			renderer.autoClear = false;
			this.quad.render(renderer);
			renderer.autoClear = true;
		}
	}

	/** Forgets everything at once: the room is gone. */
	clear() {
		this.current = null;
		this.traces = [];
	}

	dispose() {
		this.clear();
		this.mask.dispose();
		this.white.dispose();
		this.line.dispose();
		this.quad.dispose();
	}

	private isCurrent({ target }: Trace) {
		return target.parts[0] === this.current?.parts[0];
	}

	private trace(target: Touchable): Trace {
		const scene = new Scene();
		const copies = target.parts.map((part): [Mesh, Mesh] => {
			const copy = new Mesh(part.geometry, this.white);
			copy.matrixAutoUpdate = copy.matrixWorldAutoUpdate = false;
			copy.frustumCulled = false;
			scene.add(copy);
			return [part, copy];
		});
		return { target, scene, copies, color: colorOf(target).clone(), level: 0 };
	}
}

/** The pieces of an object. Drops, sparks and the like are not part of its shape. */
export const meshesOf = (targets: readonly Object3D[]) => {
	const meshes: Mesh[] = [];
	for (const target of targets) {
		target.traverse((part) => {
			if (part instanceof Mesh && !(part instanceof InstancedMesh)) meshes.push(part);
		});
	}
	return meshes;
};

/** Loose things are outlined whole. The photo of a figure is left out: its sheet is bigger than what is seen. */
export const touchableItem = ({ mesh }: Item): Touchable => {
	const parts: Mesh[] = [];
	mesh.traverseVisible((part) => {
		if (part instanceof Mesh && !(part.material instanceof Material && part.material.alphaTest)) parts.push(part);
	});
	return { parts, isLocked: () => false };
};

const colorOf = ({ isLocked }: Touchable) => (isLocked() ? LOCKED : READY);

/**
 * The part itself may be hidden, because it was merged with others or is only
 * there to be touched. What counts is where it is: a parcel that has not come is not outlined.
 */
const isInSight = (part: Object3D) => {
	let above = part.parent;
	while (above && !(above instanceof Scene)) {
		if (!above.visible) return false;
		above = above.parent;
	}
	return above !== null;
};

const vertexShader = /* glsl */ `
	varying vec2 spot;
	void main() {
		spot = uv;
		gl_Position = vec4(position.xy, 0.0, 1.0);
	}
`;

/** Grows the shape in every direction and keeps only what was not there before. */
const fragmentShader = /* glsl */ `
	uniform sampler2D mask;
	uniform vec2 reach;
	uniform vec3 color;
	uniform float level;
	varying vec2 spot;

	void main() {
		float grown = 0.0;
		for (int i = 0; i < 16; i++) {
			float angle = float(i) * 0.3926991;
			vec2 way = vec2(cos(angle), sin(angle)) * reach;
			grown = max(grown, max(texture2D(mask, spot + way).r, texture2D(mask, spot + way * 0.5).r));
		}
		float line = grown * (1.0 - texture2D(mask, spot).r);
		if (line < 0.004) discard;
		gl_FragColor = vec4(color, line * level);
		#include <colorspace_fragment>
	}
`;
