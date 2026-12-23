import { graphics } from "./graphics";

/**
 * Quality levels. Rooms never ask which one is active: everything that
 * changes between a computer and a phone is decided here.
 */
export type QualityLevel = "high" | "medium" | "low";

export interface QualitySettings {
	maxPixelRatio: number;
	shadowMapSize: number;
	ambientOcclusion: boolean;
	bloom: boolean;
	/** Frames per second while nothing moves. */
	idleFps: number;
}

export const QUALITY: Record<QualityLevel, QualitySettings> = {
	high: { maxPixelRatio: 1.75, shadowMapSize: 2048, ambientOcclusion: true, bloom: true, idleFps: 60 },
	medium: { maxPixelRatio: 1.5, shadowMapSize: 1024, ambientOcclusion: false, bloom: true, idleFps: 30 },
	low: { maxPixelRatio: 1, shadowMapSize: 512, ambientOcclusion: false, bloom: false, idleFps: 30 },
};

/** Phones and tablets start at medium; computers, at high. Without the graphics card, at low. */
export const initialQuality = (): QualityLevel => {
	if (graphics() !== "hardware") return "low";
	return window.matchMedia("(pointer: coarse)").matches ? "medium" : "high";
};

export const lowerQuality = (level: QualityLevel): QualityLevel => (level === "high" ? "medium" : "low");

const SLOW_FRAME = 1 / 38;
const WARM_UP_FRAMES = 90;

/** Notices when the device cannot keep up for a while, not just for a frame. */
export class SpeedWatch {
	private frames = 0;
	private slowness = 0;

	/** @returns true once the device has been slow long enough to lower the quality. */
	isStruggling(interval: number): boolean {
		// Long gaps are a hidden tab or a page load, not a slow device
		if (interval > 0.4 || this.frames++ < WARM_UP_FRAMES) return false;
		this.slowness = this.slowness * 0.97 + (interval > SLOW_FRAME ? 0.03 : 0);
		if (this.slowness < 0.6) return false;
		this.reset();
		return true;
	}

	reset() {
		this.frames = 0;
		this.slowness = 0;
	}
}
