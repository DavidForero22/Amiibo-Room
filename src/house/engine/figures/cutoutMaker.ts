import { analysisLayout, measureCutout, type Cutout } from "./cutout";
import type { CutoutReply, CutoutRequest } from "./cutout.worker";

/** Measures photos in the background, or here if the browser cannot. */
export class CutoutMaker {
	private worker?: Worker;
	private readonly waiting = new Map<number, (cutout?: Cutout) => void>();
	private lastId = 0;

	constructor() {
		if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return;
		this.worker = new Worker(new URL("./cutout.worker.ts", import.meta.url), { type: "module" });
		this.worker.onmessage = ({ data }: MessageEvent<CutoutReply>) => {
			this.waiting.get(data.id)?.(data.cutout);
			this.waiting.delete(data.id);
		};
		this.worker.onerror = () => {
			this.worker = undefined;
			this.waiting.forEach((reply) => reply(undefined));
			this.waiting.clear();
		};
	}

	async make(photo: Blob, image: HTMLImageElement): Promise<Cutout> {
		return (await this.askWorker(photo)) ?? measureHere(image);
	}

	dispose() {
		this.worker?.terminate();
	}

	private askWorker(photo: Blob) {
		return new Promise<Cutout | undefined>((reply) => {
			if (!this.worker) return reply(undefined);
			const id = ++this.lastId;
			this.waiting.set(id, reply);
			this.worker.postMessage({ id, photo } satisfies CutoutRequest);
		});
	}
}

const measureHere = (image: HTMLImageElement): Cutout => {
	const layout = analysisLayout(image.naturalWidth, image.naturalHeight);
	const canvas = document.createElement("canvas");
	canvas.width = layout.canvasWidth;
	canvas.height = layout.canvasHeight;
	const context = canvas.getContext("2d", { willReadFrequently: true })!;
	context.drawImage(image, layout.x, layout.y, layout.width, layout.height);
	return measureCutout(context.getImageData(0, 0, canvas.width, canvas.height).data, layout);
};
