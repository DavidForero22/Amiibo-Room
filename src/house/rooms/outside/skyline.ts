import { BackSide, CylinderGeometry, RepeatWrapping, ShaderMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { drawBuildings } from "../../objects/weather/buildings";
import { SKY_GLSL, skyUniforms, UV_VERTEX } from "../../objects/weather/skyShader";

const MIDDLE = 12;

/** The sky all around, with its clouds, and the city in front of it. */
export const skyline = defineObject((room) => {
	const { materials } = room;
	const buildings = materials.paint(512, 384, drawBuildings);
	buildings.wrapS = RepeatWrapping;
	const paint = materials.keep(
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			uniforms: { ...skyUniforms(room), buildings: { value: buildings } },
			vertexShader: UV_VERTEX,
			fragmentShader: FRAGMENT,
		})
	);
	room.decor(new CylinderGeometry(66, 66, 40, 48, 1, true), paint, [MIDDLE, 14, 0], {
		castShadow: false, receiveShadow: false, moves: true,
	});
	return {};
});

const FRAGMENT = /* glsl */ `
	uniform sampler2D buildings;
	varying vec2 vUv;
	${SKY_GLSL}
	void main() {
		vec4 building = texture2D(buildings, vUv * vec2(5.0, 1.0));
		vec3 view = mix(skyAt(vUv, 36.0, horizon, zenith), cityAt(building.rgb), building.a);
		gl_FragColor = vec4(mix(view, fog, mist * 0.85), 1.0);
	}
`;
