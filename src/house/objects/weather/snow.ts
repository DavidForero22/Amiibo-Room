import { BoxGeometry, BufferAttribute, BufferGeometry, Color, MeshStandardMaterial, PlaneGeometry, Points, ShaderMaterial, type Mesh } from "three";
import { defineObject } from "../../engine/defineObject";
import { approach, lerp, randomBetween, vec, type Triple } from "../../engine/math";
import type { Area } from "./area";
import { weather } from "./weather";

const FLAKES = 900;
/** It settles and melts slower than the sky changes. */
const SETTLE_SPEED = 0.5;
const FLAKE_SIZE = 0.09;

const MIDDLE = vec();

/** Snow lying on something: its middle, its size and, on a roof, its tilt. */
interface Layer {
	at: Triple;
	size: Triple;
	tilt?: number;
}

interface SnowOptions {
	/** Where the flakes fall. */
	area: Area;
	layers: readonly Layer[];
	/** The floor that turns white. */
	ground: Omit<Area, "height">;
}

/** Flakes in the air, and a white layer that grows while it snows. */
export const snow = defineObject<SnowOptions>((room, _at, { area, layers, ground }) => {
	const { materials } = room;
	const { mood } = room.get(weather);

	const geometry = materials.keep(new BufferGeometry());
	const points = new Float32Array(FLAKES * 3);
	const seeds = new Float32Array(FLAKES);
	for (let i = 0; i < FLAKES; i++) {
		points.set([
			randomBetween(area.left, area.right), randomBetween(0, area.height), randomBetween(area.back, area.front),
		], i * 3);
		seeds[i] = Math.random();
	}
	geometry.setAttribute("position", new BufferAttribute(points, 3));
	geometry.setAttribute("seed", new BufferAttribute(seeds, 1));
	const white = materials.keep(
		new ShaderMaterial({
			uniforms: { time: { value: 0 }, height: { value: area.height }, size: { value: 1 }, color: { value: new Color() } },
			vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false,
		})
	);
	const flakes = new Points(geometry, white);
	flakes.frustumCulled = false;
	flakes.renderOrder = 2;
	room.group.add(flakes);

	const powder = materials.keep(new MeshStandardMaterial({ color: 0xe9eff8, roughness: 0.95 }));
	const caps: [Mesh, Layer][] = layers.map((layer) => [
		room.decor(new BoxGeometry(...layer.size), powder, layer.at, {
			rotation: [layer.tilt ?? 0, 0, 0], moves: true, castShadow: false,
		}),
		layer,
	]);
	const sheet = materials.keep(
		new MeshStandardMaterial({
			color: 0xe9eff8, roughness: 0.95, transparent: true, opacity: 0, depthWrite: false,
			polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
		})
	);
	const floor = room.decor(
		new PlaneGeometry(ground.right - ground.left, ground.front - ground.back).rotateX(-Math.PI / 2), sheet,
		[(ground.left + ground.right) / 2, 0.004, (ground.back + ground.front) / 2], { castShadow: false, moves: true }
	);

	let settled = mood.snow > 0 ? 1 : 0;
	return {
		onFrame: (dt) => {
			settled = approach(settled, mood.snow > 0.05 ? 0.55 + mood.snow * 0.45 : 0, SETTLE_SPEED, dt);
			const isThere = settled > 0.02;
			floor.visible = isThere;
			sheet.opacity = settled * 0.9;
			for (const [cap, { at, size }] of caps) {
				cap.visible = isThere;
				cap.scale.y = Math.max(0.05, settled);
				cap.position.y = at[1] - (size[1] * (1 - settled)) / 2;
			}
			flakes.visible = mood.snow > 0.02;
			geometry.setDrawRange(0, Math.round(FLAKES * Math.min(1, mood.snow)));
			// With reduced motion it hangs in the air
			if (!room.tweens.reducedMotion) white.uniforms.time.value = room.time;
			// Pixels it takes one metre away
			white.uniforms.size.value =
				(FLAKE_SIZE * room.camera.camera.position.length()) / room.camera.worldPerPixel(MIDDLE);
			white.uniforms.color.value.setScalar(lerp(1, 0.55, mood.night));
		},
	};
});

const VERTEX = /* glsl */ `
	uniform float time, size, height;
	attribute float seed;
	void main() {
		vec3 flake = position;
		flake.y = mod(flake.y - time * (0.9 + seed * 0.8), height);
		flake.x += sin(time * (0.5 + seed) + seed * 40.0) * 0.5;
		flake.z += cos(time * (0.4 + seed) + seed * 70.0) * 0.3;
		vec4 seen = modelViewMatrix * vec4(flake, 1.0);
		gl_PointSize = max(1.5, size * (0.6 + seed) / -seen.z);
		gl_Position = projectionMatrix * seen;
	}
`;

const FRAGMENT = /* glsl */ `
	uniform vec3 color;
	void main() {
		float edge = length(gl_PointCoord - 0.5);
		gl_FragColor = vec4(color, 0.85 * (1.0 - smoothstep(0.2, 0.5, edge)));
	}
`;
