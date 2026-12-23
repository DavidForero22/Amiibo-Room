import { BackSide, CylinderGeometry, RepeatWrapping, ShaderMaterial } from "three";
import { defineObject } from "../../engine/defineObject";
import { drawBuildings } from "./buildings";
import { SKY_GLSL, skyUniforms, UV_VERTEX } from "./skyShader";

const DISTANCE = 66;
/** From the foot of the buildings to where the sky is darkest. */
const HORIZON_HEIGHT = 40;

/** The sky all around, with its clouds, and the city in front of it. `at` is the foot of the buildings. */
export const skyline = defineObject<{ height: number }>((room, { x, y, z }, { height }) => {
	const { materials } = room;
	const buildings = materials.paint(512, 384, drawBuildings);
	buildings.wrapS = RepeatWrapping;
	const paint = materials.keep(
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			uniforms: { ...skyUniforms(room), buildings: { value: buildings }, tall: { value: height / HORIZON_HEIGHT } },
			vertexShader: UV_VERTEX,
			fragmentShader: FRAGMENT,
		})
	);
	room.decor(new CylinderGeometry(DISTANCE, DISTANCE, height, 48, 1, true), paint, [x, y + height / 2, z], {
		castShadow: false, receiveShadow: false, moves: true,
	});
	return {};
});

const FRAGMENT = /* glsl */ `
	uniform sampler2D buildings;
	uniform float tall;
	varying vec2 vUv;
	${SKY_GLSL}
	void main() {
		vec2 at = vec2(vUv.x, vUv.y * tall);
		vec4 building = texture2D(buildings, at * vec2(5.0, 1.0));
		vec3 view = mix(skyAt(at, 36.0, horizon, zenith), cityAt(building.rgb), building.a);
		gl_FragColor = vec4(mix(view, fog, mist * 0.85), 1.0);
	}
`;
