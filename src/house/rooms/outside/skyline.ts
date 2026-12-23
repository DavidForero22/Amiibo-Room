import { BackSide, CylinderGeometry, RepeatWrapping, ShaderMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { randomBetween, randomPick } from "../../engine/math";
import { ambience } from "./ambience";

const MIDDLE = 12;

/** The sky all around, with its clouds, and the city in front of it. */
export const skyline = defineObject((room) => {
	const { materials } = room;
	const weather = room.get(ambience);
	const { mood } = weather;
	const city = materials.paint(512, 384, drawBuildings);
	city.wrapS = RepeatWrapping;
	const paint = materials.keep(
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			// The colours are those of the mood itself, so they change with it
			uniforms: {
				time: { value: 0 }, buildings: { value: city }, zenith: { value: mood.zenith }, horizon: { value: mood.horizon },
				clouds: { value: mood.clouds }, city: { value: mood.city }, fog: { value: mood.fog },
				cover: { value: 0 }, mist: { value: 0 }, night: { value: 0 }, flash: { value: 0 },
			},
			vertexShader: VERTEX,
			fragmentShader: FRAGMENT,
		})
	);
	room.decor(new CylinderGeometry(66, 66, 40, 48, 1, true), paint, [MIDDLE, 14, 0], {
		castShadow: false, receiveShadow: false, moves: true,
	});
	return {
		onFrame: () => {
			const { uniforms } = paint;
			uniforms.time.value = room.time;
			uniforms.cover.value = mood.cover;
			uniforms.mist.value = mood.mist;
			uniforms.night.value = mood.night;
			uniforms.flash.value = weather.flash;
		},
	};
});

/** Buildings on nothing: the sky shows where there is no paint. */
const drawBuildings = (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.clearRect(0, 0, width, height);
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

const VERTEX = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

const FRAGMENT = /* glsl */ `
	uniform float time, cover, mist, night, flash;
	uniform sampler2D buildings;
	uniform vec3 zenith, horizon, clouds, city, fog;
	varying vec2 vUv;

	float random(vec2 p) {
		return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5);
	}
	// It repeats every "times" across, or a seam would show behind the house
	float noise(vec2 p, float times) {
		vec2 cell = floor(p);
		vec2 at = smoothstep(0.0, 1.0, fract(p));
		float left = mod(cell.x, times), right = mod(cell.x + 1.0, times);
		return mix(
			mix(random(vec2(left, cell.y)), random(vec2(right, cell.y)), at.x),
			mix(random(vec2(left, cell.y + 1.0)), random(vec2(right, cell.y + 1.0)), at.x), at.y
		);
	}

	void main() {
		vec3 view = mix(horizon, zenith, smoothstep(0.3, 1.0, vUv.y));

		vec2 drift = vec2(vUv.x * 36.0 + time * 0.03, vUv.y * 9.0);
		float shape = noise(drift, 36.0) * 0.6 + noise(drift * 2.0, 72.0) * 0.28 + noise(drift * 4.0, 144.0) * 0.12;
		float cloud = smoothstep(0.72 - cover * 0.6, 0.95 - cover * 0.45, shape);
		view = mix(view, clouds * (0.82 + 0.25 * shape), cloud * (1.0 - night * 0.6));

		// Stars, where there are no clouds
		vec2 grid = vec2(vUv.x * 900.0, vUv.y * 90.0);
		float star = step(0.992, random(floor(grid))) * (1.0 - smoothstep(0.1, 0.45, length(fract(grid) - 0.5)));
		view += star * night * (1.0 - cover) * 0.9;
		view += flash * vec3(0.35, 0.38, 0.5);

		vec4 building = texture2D(buildings, vUv * vec2(5.0, 1.0));
		float lamp = smoothstep(0.2, 0.4, max(building.r, building.g));
		vec3 wall = city * (0.85 + building.b * 6.0) * (1.0 + flash);
		vec3 window = mix(city * 0.72, building.rgb, night);
		view = mix(view, mix(wall, window, lamp), building.a);

		gl_FragColor = vec4(mix(view, fog, mist * 0.85), 1.0);
	}
`;
