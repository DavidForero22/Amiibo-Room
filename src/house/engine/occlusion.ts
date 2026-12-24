import { N8AOPass } from "n8ao";
import { Texture, WebGLRenderTarget, type Camera, type Scene } from "three";
import type { Pass } from "three/addons/postprocessing/Pass.js";

/**
 * The soft shadows where things touch. Only the high quality has them, so
 * View.ts asks for this file when it is needed.
 */

/** Draws the scene itself, so it takes the place of RenderPass. */
export const occlusionPass = (scene: Scene, camera: Camera, intensity: number): Pass => {
	const pass = new N8AOPass(scene, camera, 1, 1);
	Object.assign(pass.configuration, {
		aoRadius: 0.9,
		distanceFalloff: 0.6,
		intensity,
		gammaCorrection: false,
		halfRes: true,
		// The acrylic would double the cost for a difference nobody sees
		autoDetectTransparency: false,
		transparencyAware: false,
	});
	pass.setQualityMode("Low");
	return pass;
};

/** Its own `dispose` does nothing, and its buffers are as big as the screen. */
export const freeOcclusion = (pass: Pass) => {
	if (!(pass instanceof N8AOPass)) return;
	for (const [name, part] of Object.entries(pass)) {
		if (part instanceof WebGLRenderTarget || part instanceof Texture || name.endsWith("Quad")) part?.dispose();
	}
};
