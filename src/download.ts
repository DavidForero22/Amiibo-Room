/**
 * Downloads the application, telling how much of it has arrived, from 0 to 1.
 * An import() does not tell, so this asks for the same files first and leaves
 * them in the cache for it. scripts/preloadApp.ts marks the files and their
 * sizes; there are none in development.
 */
export const downloadApp = async (onProgress: (arrived: number) => void) => {
	const links = [...document.querySelectorAll<HTMLLinkElement>("link[data-size]")];
	const size = links.reduce((sum, link) => sum + Number(link.dataset.size), 0);
	let arrived = 0;

	const download = async ({ href }: HTMLLinkElement) => {
		const reader = (await fetch(href)).body?.getReader();
		if (!reader) return;
		for (let part = await reader.read(); !part.done; part = await reader.read()) {
			arrived += part.value.length;
			onProgress(Math.min(1, arrived / size));
		}
	};
	// If one fails the import tries again, and it is the one that reports the error
	await Promise.allSettled(links.map(download));
};
