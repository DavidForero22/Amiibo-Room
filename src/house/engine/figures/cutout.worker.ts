/// <reference lib="webworker" />
import { analysisLayout, measureCutout, type Cutout } from "./cutout";

export interface CutoutRequest {
	id: number;
	photo: Blob;
}

export interface CutoutReply {
	id: number;
	cutout?: Cutout;
}

const scope = self as unknown as DedicatedWorkerGlobalScope;

scope.onmessage = async ({ data: { id, photo } }: MessageEvent<CutoutRequest>) => {
	let cutout: Cutout | undefined;
	try {
		const bitmap = await createImageBitmap(photo);
		const layout = analysisLayout(bitmap.width, bitmap.height);
		const canvas = new OffscreenCanvas(layout.canvasWidth, layout.canvasHeight);
		const context = canvas.getContext("2d", { willReadFrequently: true })!;
		context.drawImage(bitmap, layout.x, layout.y, layout.width, layout.height);
		bitmap.close();
		cutout = measureCutout(context.getImageData(0, 0, canvas.width, canvas.height).data, layout);
	} catch (error) {
		console.warn("Cutout failed in the worker", error);
	}
	scope.postMessage({ id, cutout } satisfies CutoutReply);
};
