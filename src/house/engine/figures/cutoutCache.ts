import { FIGURES_DATABASE } from "../../../storageKeys";
import { CUTOUT_VERSION, type Cutout } from "./cutout";

/** Photos and their cutouts, kept in the browser so the next visit skips both. */
export interface CachedFigure {
	photo: Blob;
	cutout: Cutout;
}

const STORE = "cutouts";

let opening: Promise<IDBDatabase> | undefined;

const open = () =>
	(opening ??= new Promise((resolve, reject) => {
		const request = indexedDB.open(FIGURES_DATABASE, CUTOUT_VERSION);
		request.onupgradeneeded = () => {
			// A new version measures differently: start over
			if (request.result.objectStoreNames.contains(STORE)) request.result.deleteObjectStore(STORE);
			request.result.createObjectStore(STORE);
		};
		request.onsuccess = () => {
			// Never block another tab that needs a newer version
			request.result.onversionchange = () => {
				request.result.close();
				opening = undefined;
			};
			resolve(request.result);
		};
		request.onerror = () => reject(request.error);
	}));

const run = async <T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>) => {
	const database = await open();
	return new Promise<T>((resolve, reject) => {
		const request = work(database.transaction(STORE, mode).objectStore(STORE));
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
};

/** Both are best effort: private windows and full disks must not break the room. */
export const readCachedFigure = (id: string): Promise<CachedFigure | undefined> =>
	run("readonly", (store) => store.get(id) as IDBRequest<CachedFigure | undefined>).catch(() => undefined);

export const cacheFigure = (id: string, figure: CachedFigure): Promise<void> =>
	run("readwrite", (store) => store.put(figure, id)).then(
		() => {},
		() => {}
	);
