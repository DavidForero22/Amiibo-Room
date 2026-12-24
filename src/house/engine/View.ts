import {
	ACESFilmicToneMapping,
	PCFSoftShadowMap,
	PerspectiveCamera,
	PMREMGenerator,
	Scene,
	Texture,
	Vector2,
	WebGLRenderer,
	type SpotLight,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import type { RoomLook } from "./defineRoom";
import { QUALITY, type QualityLevel } from "./quality";

let occlusion: typeof import("./occlusion") | undefined;

/** Downloads what only some levels use. If it cannot, the room is drawn without it. */
export const loadEffects = async (level: QualityLevel) => {
	if (!QUALITY[level].ambientOcclusion) return;
	try {
		occlusion ??= await import("./occlusion");
	} catch (error) {
		console.warn(error);
	}
};

/** What the view needs from the room it draws. */
export interface Viewable {
	scene: Scene;
	look: RoomLook;
	/** The only light allowed to cast shadows. */
	shadowLight?: SpotLight;
}

/** Everything about putting a room on screen: canvas, effects and shadows. */
export class View {
	readonly camera = new PerspectiveCamera(36, 1, 0.1, 120);
	readonly renderer: WebGLRenderer;
	/** Soft studio reflections shared by every room. */
	readonly environment: Texture;
	quality: QualityLevel;
	private composer?: EffectComposer;
	private room?: Viewable;

	constructor(container: HTMLElement, quality: QualityLevel) {
		this.quality = quality;
		this.renderer = new WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = PCFSoftShadowMap;
		// Shadows are the costliest part of a still room: redraw them on demand
		this.renderer.shadowMap.autoUpdate = false;
		this.renderer.toneMapping = ACESFilmicToneMapping;
		this.renderer.info.autoReset = false;

		const generator = new PMREMGenerator(this.renderer);
		this.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
		generator.dispose();

		container.appendChild(this.renderer.domElement);
	}

	get canvas() {
		return this.renderer.domElement;
	}

	show(room: Viewable) {
		this.room = room;
		room.scene.environment = this.environment;
		this.renderer.toneMappingExposure = room.look.exposure;
		this.rebuild();
	}

	setQuality(level: QualityLevel) {
		if (level === this.quality) return;
		this.quality = level;
		this.rebuild();
	}

	resize() {
		const { clientWidth: width, clientHeight: height } = this.canvas.parentElement ?? this.canvas;
		if (!width || !height) return;
		const pixelRatio = Math.min(window.devicePixelRatio, QUALITY[this.quality].maxPixelRatio);
		this.camera.aspect = width / height;
		this.camera.updateProjectionMatrix();
		this.renderer.setPixelRatio(pixelRatio);
		this.renderer.setSize(width, height, false);
		this.composer?.setPixelRatio(pixelRatio);
		this.composer?.setSize(width, height);
	}

	refreshShadows() {
		this.renderer.shadowMap.needsUpdate = true;
	}

	render(dt: number) {
		this.renderer.info.reset();
		this.composer?.render(dt);
	}

	dispose() {
		this.room = undefined;
		this.disposeComposer();
		this.environment.dispose();
		this.renderer.dispose();
		this.renderer.forceContextLoss();
		this.canvas.remove();
	}

	/** Passes hold full-screen buffers, so a level only creates the ones it uses. */
	private rebuild() {
		if (!this.room) return;
		const { scene, look, shadowLight } = this.room;
		const settings = QUALITY[this.quality];

		if (settings.ambientOcclusion && !occlusion) {
			// Until it arrives, the room is drawn without it
			void loadEffects(this.quality).then(() => occlusion && this.rebuild());
		}

		this.disposeComposer();
		this.composer = new EffectComposer(this.renderer);
		this.composer.addPass(
			settings.ambientOcclusion && occlusion
				? occlusion.occlusionPass(scene, this.camera, look.occlusion)
				: new RenderPass(scene, this.camera)
		);
		if (settings.bloom && look.bloom > 0) {
			this.composer.addPass(new UnrealBloomPass(new Vector2(1, 1), look.bloom, 0.6, 1));
		}
		this.composer.addPass(new SMAAPass());
		this.composer.addPass(new OutputPass());

		if (shadowLight) {
			shadowLight.shadow.mapSize.setScalar(settings.shadowMapSize);
			shadowLight.shadow.map?.dispose();
			shadowLight.shadow.map = null;
		}
		this.resize();
		this.refreshShadows();
	}

	private disposeComposer() {
		this.composer?.passes.forEach((pass) => {
			pass.dispose();
			occlusion?.freeOcclusion(pass);
		});
		this.composer?.dispose();
		this.composer = undefined;
	}
}
