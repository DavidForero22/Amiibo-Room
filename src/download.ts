/**
 * Downloads the application, telling how much of it has arrived, from 0 to 1.
 * An import() does not tell, so this asks for the same file first and leaves it
 * in the cache for it. scripts/preloadApp.ts marks the file and its size; there
 * is none in development.
 */
export const downloadApp = async (onProgress: (arrived: number) => void) => {
	const link = document.querySelector<HTMLLinkElement>("link[data-size]");
	if (!link) return;
	try {
		const reader = (await fetch(link.href)).body?.getReader();
		if (!reader) return;
		const size = Number(link.dataset.size);
		let arrived = 0;
		for (let part = await reader.read(); !part.done; part = await reader.read()) {
			arrived += part.value.length;
			onProgress(Math.min(1, arrived / size));
		}
	} catch {
		// The import tries again, and it is the one that reports the error
	}
};
