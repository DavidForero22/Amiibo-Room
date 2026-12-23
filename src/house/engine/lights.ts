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
	private level: number;
	private flickering = 0;
	private readonly lights: [Light, number][];
	private readonly glows: [MeshStandardMaterial, number][];

	constructor({ lights = [], glows = [], on = true, litAt = 0, label }: SwitchParts, collected: number) {
		this.litAt = litAt;
		this.label = label;
		this.works = collected >= litAt;
		this.on = on && this.works;
		this.level = this.on ? 1 : 0;
		// The intensity written in the room file is the one at full power
		this.lights = lights.map((light) => [light, light.intensity]);
		this.glows = glows.map((glow) => [glow, glow.emissiveIntensity]);
	}

	/** The collection has grown enough: it lights up for the first time. */
	start() {
		this.works = true;
		this.on = true;
		this.flicker(1.1);
	}

	toggle() {
		this.on = !this.on;
		this.flicker(0.35);
	}

	flicker(seconds: number) {
		this.flickering = seconds;
	}

	update(dt: number) {
		this.level = approach(this.level, this.on ? 1 : 0, 9, dt);
		let power = this.level;
		if (this.flickering > 0) {
			this.flickering -= dt;
			if (Math.random() < 0.4) power *= 0.15;
		}
		for (const [light, full] of this.lights) light.intensity = full * power;
		for (const [glow, full] of this.glows) glow.emissiveIntensity = full * power;
	}
}
