/** What draws the 3D: the graphics card, the processor (slowly) or nothing at all. */
export type Graphics = "hardware" | "software" | "none";

const canDraw = (failIfMajorPerformanceCaveat: boolean) => {
	const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat });
	// Browsers allow only a few at a time
	context?.getExtension("WEBGL_lose_context")?.loseContext();
	return context !== null;
};

let known: Graphics | undefined;

/** Asked to the browser once: changing it means restarting it. */
export const graphics = (): Graphics => (known ??= canDraw(true) ? "hardware" : canDraw(false) ? "software" : "none");
