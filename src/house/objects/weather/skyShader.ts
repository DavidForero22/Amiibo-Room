import type { LiveRoom } from "../../engine/LiveRoom";
import { weather } from "./weather";

/** What `SKY_GLSL` needs. The colours are those of the mood itself, so they change with it. */
export const skyUniforms = (room: LiveRoom) => {
	const outside = room.get(weather);
	const { mood } = outside;
	const uniforms = {
		zenith: { value: mood.zenith }, horizon: { value: mood.horizon }, clouds: { value: mood.clouds },
		city: { value: mood.city }, fog: { value: mood.fog },
		time: { value: 0 }, flash: { value: 0 }, cover: { value: 0 }, mist: { value: 0 }, night: { value: 0 },
		rain: { value: 0 }, snow: { value: 0 }, storm: { value: 0 },
	};
	const update = () => {
		uniforms.time.value = room.time;
		uniforms.flash.value = outside.flash;
		for (const name of ["cover", "mist", "night", "rain", "snow", "storm"] as const) uniforms[name].value = mood[name];
	};
	update();
	room.onFrame(update);
	return uniforms;
};

export const UV_VERTEX = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

export const SKY_GLSL = /* glsl */ `
	uniform float time, flash, cover, mist, night, rain, snow, storm;
	uniform vec3 zenith, horizon, clouds, city, fog;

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

	// Gradient, clouds and stars. "wide" is how many clouds fit across
	vec3 skyAt(vec2 at, float wide, vec3 low, vec3 high) {
		vec3 view = mix(low, high, smoothstep(0.3, 1.0, at.y));

		vec2 drift = vec2(at.x * wide + time * 0.03, at.y * 9.0);
		float shape = noise(drift, wide) * 0.6 + noise(drift * 2.0, wide * 2.0) * 0.28 + noise(drift * 4.0, wide * 4.0) * 0.12;
		float cloud = smoothstep(0.72 - cover * 0.6, 0.95 - cover * 0.45, shape);
		view = mix(view, clouds * (0.82 + 0.25 * shape), cloud * (1.0 - night * 0.6));

		// Stars, where there are no clouds
		vec2 grid = vec2(at.x * wide * 25.0, at.y * 90.0);
		float star = step(0.992, random(floor(grid))) * (1.0 - smoothstep(0.1, 0.45, length(fract(grid) - 0.5)));
		view += star * night * (1.0 - cover) * 0.9;
		return view + flash * vec3(0.35, 0.38, 0.5);
	}

	// Buildings far away, with their windows lit at night
	vec3 cityAt(vec3 paint) {
		float lamp = smoothstep(0.2, 0.4, max(paint.r, paint.g));
		vec3 wall = city * (0.85 + paint.b * 6.0) * (1.0 + flash);
		return mix(wall, mix(city * 0.72, paint, night), lamp);
	}

	// Anything painted by daylight. Its lit windows are the only warm and bright thing in it
	vec3 landAt(vec3 paint) {
		float lamp = smoothstep(0.5, 0.7, paint.r);
		vec3 light = mix(vec3(0.95 - cover * 0.3 - storm * 0.35), vec3(0.075, 0.14, 0.3), night) * (1.0 + flash);
		vec3 ground = mix(paint, vec3(0.85), snow * 0.6) * light;
		return mix(ground, mix(vec3(0.03, 0.04, 0.07), paint, night), lamp);
	}
`;
