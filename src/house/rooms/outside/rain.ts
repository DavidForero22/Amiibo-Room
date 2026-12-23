import { BufferAttribute, BufferGeometry, Color, LineSegments, ShaderMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { lerp, randomBetween } from "../../engine/math";
import { weather } from "../../objects/weather/weather";

/** In a downpour. The usual rain has just over half. */
const DROPS = 1150;
const AREA = { left: -26, right: 30, back: -0.6, front: 13, height: 13 };
const LENGTH = 0.42;

/** Rain over the street, as much as the sky says. The porch keeps it off the door. */
export const rain = defineObject((room) => {
	const { materials } = room;
	const { mood } = room.get(weather);
	const points = new Float32Array(DROPS * 6);
	const ends = new Float32Array(DROPS * 2);
	const speeds = new Float32Array(DROPS * 2);
	for (let i = 0; i < DROPS; i++) {
		const drop = [
			randomBetween(AREA.left, AREA.right), randomBetween(0, AREA.height), randomBetween(AREA.back, AREA.front),
		];
		points.set([...drop, ...drop], i * 6);
		ends.set([0, 1], i * 2);
		speeds.fill(randomBetween(11, 16), i * 2, i * 2 + 2);
	}
	const geometry = materials.keep(new BufferGeometry());
	geometry.setAttribute("position", new BufferAttribute(points, 3));
	geometry.setAttribute("end", new BufferAttribute(ends, 1));
	geometry.setAttribute("speed", new BufferAttribute(speeds, 1));
	const water = materials.keep(
		new ShaderMaterial({
			uniforms: { time: { value: 0 }, opacity: { value: 0.3 }, color: { value: new Color(0xb9c4dc) } },
			vertexShader: VERTEX,
			fragmentShader: FRAGMENT,
			transparent: true,
			depthWrite: false,
		})
	);
	const lines = new LineSegments(geometry, water);
	lines.frustumCulled = false;
	lines.renderOrder = 2;
	room.group.add(lines);
	return {
		onFrame: () => {
			lines.visible = mood.rain > 0.02;
			geometry.setDrawRange(0, Math.round(DROPS * mood.rain) * 2);
			water.uniforms.time.value = room.time;
			// Against a light sky it would not be seen
			water.uniforms.opacity.value = lerp(0.55, 0.3, mood.night);
		},
	};
});

const VERTEX = /* glsl */ `
	uniform float time;
	attribute float end;
	attribute float speed;
	varying float vEnd;
	void main() {
		vEnd = end;
		vec3 drop = position;
		drop.y = mod(drop.y - time * speed, ${AREA.height.toFixed(1)}) + end * ${LENGTH.toFixed(2)};
		drop.x += end * 0.05;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(drop, 1.0);
	}
`;

const FRAGMENT = /* glsl */ `
	uniform vec3 color;
	uniform float opacity;
	varying float vEnd;
	void main() {
		gl_FragColor = vec4(color, opacity * (1.0 - vEnd));
	}
`;
