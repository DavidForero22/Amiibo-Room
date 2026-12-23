import { Color, ShaderMaterial, Vector3 } from "three";
import type { LiveRoom } from "../../engine/LiveRoom";
import type { Paint } from "../../engine/Materials";
import { drawBuildings } from "./buildings";
import { SKY_GLSL, skyUniforms, UV_VERTEX } from "./skyShader";

/** What is seen through a window. The sky is left without paint. */
export interface View {
	draw: Paint;
	/** Far from the lamps of the city: painted by daylight, and with a night of its own. */
	land?: {
		horizon: number;
		zenith: number;
		/** Across, up and radius, as parts of the height of the view. */
		moon: readonly [number, number, number];
	};
}

const CITY: View = { draw: drawBuildings };

/** The sky at this moment behind a window, with rain or snow in front. `aspect` is width by height. */
export const skyGlass = (room: LiveRoom, aspect: number, { draw, land }: View = CITY): ShaderMaterial => {
	const { materials } = room;
	return materials.keep(
		new ShaderMaterial({
			defines: land ? { LAND: "" } : {},
			uniforms: {
				...skyUniforms(room),
				painted: { value: materials.paint(512, 384, draw) },
				aspect: { value: aspect },
				nightHorizon: { value: new Color(land?.horizon) },
				nightZenith: { value: new Color(land?.zenith) },
				moon: { value: new Vector3(...(land?.moon ?? [])) },
			},
			vertexShader: UV_VERTEX,
			fragmentShader: FRAGMENT,
		})
	);
};

const FRAGMENT = /* glsl */ `
	uniform sampler2D painted;
	uniform float aspect;
	uniform vec3 nightHorizon, nightZenith, moon;
	varying vec2 vUv;
	${SKY_GLSL}
	vec3 viewAt(vec2 at) {
		vec4 paint = texture2D(painted, at);
		float wide = floor(aspect * 4.0);
		#ifdef LAND
			vec3 sky = skyAt(at, wide, mix(horizon, nightHorizon, night), mix(zenith, nightZenith, night));
			// Through thin clouds it can still be guessed
			float far = length(vec2(at.x * aspect, at.y) - moon.xy) / moon.z;
			float shine = (1.0 - smoothstep(0.93, 1.0, far)) + 0.25 * exp(-far * 0.7);
			sky += vec3(1.0, 0.88, 0.66) * shine * smoothstep(0.5, 1.0, night) * (1.0 - cover * 0.55);
			return mix(mix(sky, landAt(paint.rgb), paint.a), fog, mist * 0.7);
		#else
			return mix(mix(skyAt(at, wide, horizon, zenith), cityAt(paint.rgb), paint.a), fog, mist * 0.7);
		#endif
	}

	// Water running down the glass in columns
	float dropAt(vec2 at) {
		float column = at.x * 70.0 * aspect;
		float id = floor(column);
		float fall = fract(at.y * 1.6 + time * (0.7 + random(vec2(id, 1.0)) * 0.6) + random(vec2(id, 3.0)));
		float body = smoothstep(0.86, 0.99, 1.0 - fall) * (1.0 - smoothstep(0.99, 1.0, 1.0 - fall));
		float thin = 1.0 - smoothstep(0.15, 0.4, abs(fract(column) - 0.5));
		return body * thin * step(random(vec2(id, 7.0)), rain * 0.8);
	}

	float flakesAt(vec2 at, float size) {
		vec2 place = vec2(at.x * aspect + sin(time * 0.5 + at.y * 6.0) * 0.02, at.y + time * 0.9 / size) * size;
		vec2 id = floor(place);
		vec2 middle = 0.3 + 0.4 * vec2(random(id + size), random(id + size + 5.0));
		return (1.0 - smoothstep(0.08, 0.17, length(fract(place) - middle))) * step(random(id + 9.5), snow * 0.5);
	}

	void main() {
		float drop = dropAt(vUv);
		vec3 view = viewAt(vUv + vec2(drop * 0.012, 0.0));
		float flakes = max(flakesAt(vUv, 14.0), max(flakesAt(vUv, 22.0), flakesAt(vUv, 34.0) * 0.7));
		view = mix(view, vec3(mix(0.95, 0.4, night)), flakes * 0.9);
		view = view * mix(0.8, 1.6, night) + drop * vec3(0.12, 0.13, 0.15);
		gl_FragColor = vec4(view, 1.0);
	}
`;
