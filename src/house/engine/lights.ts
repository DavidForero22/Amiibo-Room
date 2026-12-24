import type { Light, MeshStandardMaterial } from "three";
import { approach } from "./math";
import type { TextKey } from "./text";

interface SwitchParts {
	lights?: Light[];
	/** Glowing surfaces that go with the light. */
	glows?: MeshStandardMaterial[];
	on?: boolean;
	/** Figures the collection needs before it works. */
	litAt?: number;
	/** It goes on at dusk and off at dawn, in rooms in the open air. */
	afterDark?: boolean;
	/** Its name, to announce it when it starts working. */
	label?: TextKey;
}

/** Something that turns on and off: a lamp, a neon, a television. */
export class LightSwitch {
	on: boolean;
	/** It has the figures it needed. */
	works: boolean;
	readonly litAt: number;
	readonly label?: TextKey;
	private readonly afterDark: boolean;
	private level: number;
	private flickering = 0;
	private readonly lights: [Light, number][];
	private readonly glows: [MeshStandardMaterial, number][];

	constructor({ lights = [], glows = [], on = true, litAt = 0, afterDark = false, label }: SwitchParts, collected: number, isDark: boolean) {
		this.afterDark = afterDark;
		this.litAt = litAt;
		this.label = label;
		this.works = collected >= litAt;
		this.on = on && this.works && (isDark || !afterDark);
		this.level = this.on ? 1 : 0;
		// The intensity written in the room file is the one at full power
		this.lights = lights.map((light) => [light, light.intensity]);
		this.glows = glows.map((glow) => [glow, glow.emissiveIntensity]);
	}

	/** The collection has grown enough: it lights up for the first time. */
	start(isDark: boolean) {
		this.works = true;
		if (this.afterDark && !isDark) return;
		this.on = true;
		this.flicker(1.1);
	}

	/** Night has fallen, or it is over. */
	followDark(isDark: boolean) {
		if (!this.afterDark || !this.works || this.on === isDark) return;
		this.on = isDark;
		if (isDark) this.flicker(0.6);
	}

	toggle() {
		this.on = !this.on;
		this.flicker(0.35);
	}

	flicker(seconds: number) {
		this.flickering = seconds;
	}

	/** `supply` is the power that gets to the room, from 0 to 1. */
	update(dt: number, supply: number) {
		this.level = approach(this.level, this.on ? 1 : 0, 9, dt);
		let power = this.level * supply;
		if (this.flickering > 0) {
			this.flickering -= dt;
			if (Math.random() < 0.4) power *= 0.15;
		}
		for (const [light, full] of this.lights) light.intensity = full * power;
		for (const [glow, full] of this.glows) glow.emissiveIntensity = full * power;
	}
}
