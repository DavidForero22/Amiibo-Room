import { keepNextTap } from "../engine/input/keepNextTap";
import { clamp } from "../engine/math";

export interface SkyControls {
	/** Drags the sky, in pixels. */
	slide: (x: number, y: number) => void;
	/** Below 1, closer. */
	zoom: (factor: number) => void;
}

const KEY_STEP = 40;
const SLIDES: Record<string, readonly [number, number]> = {
	ArrowLeft: [KEY_STEP, 0], ArrowRight: [-KEY_STEP, 0], ArrowUp: [0, KEY_STEP], ArrowDown: [0, -KEY_STEP],
};
const ZOOMS: Record<string, number> = { "+": 0.8, "=": 0.8, "-": 1.25 };

/** Moves the sky with the mouse, the fingers or the keyboard. */
export class SkyInput {
	private readonly canvas: HTMLCanvasElement;
	private readonly controls: SkyControls;
	private readonly letFling: () => void;
	private readonly pointers = new Map<number, { x: number; y: number }>();

	constructor(canvas: HTMLCanvasElement, controls: SkyControls) {
		this.canvas = canvas;
		this.controls = controls;
		canvas.addEventListener("pointerdown", this.onDown);
		canvas.addEventListener("pointermove", this.onMove);
		canvas.addEventListener("pointerup", this.onUp);
		canvas.addEventListener("pointercancel", this.onUp);
		canvas.addEventListener("wheel", this.onWheel, { passive: false });
		canvas.addEventListener("keydown", this.onKey);
		this.letFling = keepNextTap(canvas);
	}

	dispose() {
		const { canvas } = this;
		this.letFling();
		canvas.removeEventListener("pointerdown", this.onDown);
		canvas.removeEventListener("pointermove", this.onMove);
		canvas.removeEventListener("pointerup", this.onUp);
		canvas.removeEventListener("pointercancel", this.onUp);
		canvas.removeEventListener("wheel", this.onWheel);
		canvas.removeEventListener("keydown", this.onKey);
	}

	/** How far apart two fingers are. */
	private get spread() {
		const [a, b] = this.pointers.values();
		return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
	}

	private readonly onDown = ({ pointerId, clientX, clientY }: PointerEvent) => {
		this.canvas.setPointerCapture(pointerId);
		this.pointers.set(pointerId, { x: clientX, y: clientY });
	};

	private readonly onMove = ({ pointerId, clientX, clientY }: PointerEvent) => {
		const before = this.pointers.get(pointerId);
		if (!before) return;
		const spread = this.spread;
		this.pointers.set(pointerId, { x: clientX, y: clientY });
		if (spread) this.controls.zoom(spread / Math.max(1, this.spread));
		else this.controls.slide(clientX - before.x, clientY - before.y);
	};

	private readonly onUp = ({ pointerId }: PointerEvent) => {
		this.pointers.delete(pointerId);
	};

	private readonly onWheel = (event: WheelEvent) => {
		event.preventDefault();
		this.controls.zoom(Math.exp(clamp(event.deltaY, -60, 60) * 0.004));
	};

	private readonly onKey = (event: KeyboardEvent) => {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key in ZOOMS) this.controls.zoom(ZOOMS[event.key]);
		else if (event.key in SLIDES) this.controls.slide(...SLIDES[event.key]);
		else return;
		event.preventDefault();
	};
}
