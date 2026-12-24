import type { Cutout } from "./cutout";
import { cacheFigure, readCachedFigure } from "./cutoutCache";
import { CutoutMaker } from "./cutoutMaker";
import type { Figure } from "./figure";
import { placeholderPhoto } from "./placeholder";

/** Without its photo by then, a figure comes with a plain one. Long, for thirty at a time on a slow phone. */
const TIMEOUT_MS = 30_000;

export interface FigureSource {
	image: HTMLImageElement;
	cutout: Cutout;
}

/** Gets the photo and cutout of each figure: from the browser if it can, else from the network. */
export class FigureLibrary {
	private readonly maker = new CutoutMaker();
	private readonly loading = new Map<string, Promise<FigureSource>>();

	load(figure: Figure): Promise<FigureSource> {
		const known = this.loading.get(figure.id);
		if (known) return known;
		const source = this.fetch(figure);
		this.loading.set(figure.id, source);
		return source;
	}

	/** Forgets a figure that left the room, so its photo can be freed. */
	release(id: string) {
		this.loading.delete(id);
	}

	dispose() {
		this.maker.dispose();
		this.loading.clear();
	}

	private async fetch(figure: Figure): Promise<FigureSource> {
		const cached = await readCachedFigure(figure.id);
		if (cached) return { image: await decode(cached.photo), cutout: cached.cutout };
		try {
			const response = await fetch(figure.image, { signal: AbortSignal.timeout(TIMEOUT_MS) });
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const photo = await response.blob();
			const image = await decode(photo);
			const cutout = await this.maker.make(photo, image);
			void cacheFigure(figure.id, { photo, cutout });
			return { image, cutout };
		} catch (error) {
			// Not cached: next visit tries the real photo again
			console.warn(`No photo for ${figure.name}`, error);
			const photo = await placeholderPhoto(figure);
			const image = await decode(photo);
			return { image, cutout: await this.maker.make(photo, image) };
		}
	}
}

const decode = async (photo: Blob) => {
	const url = URL.createObjectURL(photo);
	const image = new Image();
	image.src = url;
	await image.decode();
	URL.revokeObjectURL(url);
	return image;
};
