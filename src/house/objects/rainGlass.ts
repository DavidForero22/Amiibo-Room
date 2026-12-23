import { ShaderMaterial } from "three";
import type { LiveRoom } from "../engine/LiveRoom";
import { randomBetween, randomPick } from "../engine/math";

/** The night city through the rain, for whatever is behind a window, or another view given in `draw`. It moves by itself. */
export const rainGlass = (room: LiveRoom, draw = drawCity): ShaderMaterial => {
	const { materials } = room;
	const glass = materials.keep(
		new ShaderMaterial({
			uniforms: { time: { value: 0 }, city: { value: materials.paint(512, 384, draw) } },
			vertexShader: RAIN_VERTEX,
			fragmentShader: RAIN_FRAGMENT,
		})
	);
	room.onFrame(() => (glass.uniforms.time.value = room.time));
	return glass;
};

export const drawCity = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const sky = context.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, "#141a2c");
	sky.addColorStop(1, "#6b3a26");
	context.fillStyle = sky;
	context.fillRect(0, 0, width, height);
	for (let x = -10; x < width; x += 34) {
		const roof = randomBetween(80, 230);
		context.fillStyle = `rgb(${randomBetween(10, 24)},${randomBetween(12, 20)},${randomBetween(22, 34)})`;
		context.fillRect(x, roof, 32, height);
		for (let y = roof + 8; y < height; y += 13) {
			for (let column = 0; column < 3; column++) {
				if (Math.random() > 0.35) continue;
				context.fillStyle = randomPick(["#ffbf69", "#ffe0a3", "#7fd8c4"]);
				context.fillRect(x + 4 + column * 9, y, 5, 6);
			}
		}
	}
};

const RAIN_VERTEX = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

/** Drops falling in columns, each bending the city behind it a little. */
const RAIN_FRAGMENT = /* glsl */ `
	uniform float time;
	uniform sampler2D city;
	varying vec2 vUv;

	float random(vec2 p) {
		return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5);
	}

	void main() {
		vec2 column = vec2(floor(vUv.x * 90.0), 0.0);
		float fall = fract(vUv.y * 2.0 + time * (1.2 + random(column)) + random(column + 3.0));
		float drop = smoothstep(0.93, 1.0, fall) * step(0.45, random(column + 7.0));
		vec3 view = texture2D(city, vUv + vec2(drop * 0.012, 0.0)).rgb;
		gl_FragColor = vec4(view * 1.6 + drop * vec3(0.12, 0.13, 0.15), 1.0);
	}
`;
