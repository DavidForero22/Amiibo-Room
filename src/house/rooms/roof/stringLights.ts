import { Color, SphereGeometry, SpotLight } from "three";
import { defineObject } from "../../engine/defineObject";
import { isDark } from "../../engine/sky";
import { FESTIVE_COLORS } from "../../objects/festive/palette";

const SAG = 0.7;

interface StringLightsOptions {
	/** Its two ends. */
	from: readonly [number, number, number];
	to: readonly [number, number, number];
	bulbs: number;
	light: number;
	pole: number;
}

interface StringLightsApi {
	isOn: () => boolean;
}

/** Garland of bulbs from pole to pole. At night it lights the terrace, shadows included. */
export const stringLights = defineObject<StringLightsOptions, StringLightsApi>((room, _at, { from, to, bulbs, light, pole }) => {
	const { materials } = room;
	const dark = materials.matte(pole);
	// On festivities, the colours of the season take turns
	const glows = room.festivity
		? FESTIVE_COLORS[room.festivity].bulbs.map((color) => materials.glow(color, new Color(color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6 ? 3.2 : 1.6))
		: [materials.glow(light, 3.2)];
	const at = (part: number) => [
		from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part - SAG * (1 - (part * 2 - 1) ** 2), from[2] + (to[2] - from[2]) * part,
	] as const;
	const long = Math.hypot(to[0] - from[0], to[2] - from[2]);
	const turn = -Math.atan2(to[2] - from[2], to[0] - from[0]);
	const still = { castShadow: false };
	for (const [x, y, z] of [from, to]) room.decor(materials.cylinder(0.05, 0.07, y, 10), dark, [x, y / 2, z]);
	for (let i = 0; i < 24; i++) {
		const [start, end] = [at(i / 24), at((i + 1) / 24)];
		const drop = end[1] - start[1];
		const wire = room.decor(materials.box(Math.hypot(long / 24, drop), 0.025, 0.025, 0.005), dark, [
			(start[0] + end[0]) / 2, (start[1] + end[1]) / 2, (start[2] + end[2]) / 2,
		], still);
		wire.rotation.set(0, turn, Math.atan2(drop, long / 24), "YXZ");
	}
	const lamps = Array.from({ length: bulbs }, (_, i) => {
		const [x, y, z] = at((i + 0.5) / bulbs);
		room.decor(materials.cylinder(0.05, 0.05, 0.1, 8), dark, [x, y - 0.05, z], still);
		return room.decor(new SphereGeometry(0.1, 12, 10), glows[i % glows.length], [x, y - 0.17, z], still);
	});

	const beam = new SpotLight(light, 48, 26, 1.05, 0.8, 1);
	beam.position.set((from[0] + to[0]) / 2, 7.4, 4.4);
	beam.target.position.set((from[0] + to[0]) / 2 + 0.6, 0, -1.6);
	beam.castShadow = true;
	beam.shadow.bias = -0.0004;
	beam.shadow.normalBias = 0.02;
	beam.shadow.camera.near = 1;
	room.scene.add(beam.target);
	room.shadowLight = beam;
	const power = room.lamp({ glows, afterDark: true });
	// By day the bulbs can be on, but they add nothing to the sun
	const lighting = room.switchable({ lights: [beam], afterDark: true });
	return {
		label: "house.roof.objects.garland",
		touch: lamps,
		onTap: () => room.tapLamp(power),
		onFrame: () => {
			const isNight = isDark(room.sky);
			lighting.on = power.on && isNight;
			if (isNight) room.castShadowsFrom(beam);
		},
		api: { isOn: () => power.on },
	};
});
