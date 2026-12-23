import { STORAGE_KEYS } from "../storageKeys";
import { play, type Player } from "./play";
import { playReload } from "./reload";
import "./intro.css";

/**
 * What covers the page while it loads. The first time in a session, a van finds
 * a pothole and drops a parcel, and the road opens to show the page. After that,
 * the plan of the house, whose name fills up. index.html decides which, to paint
 * their colour before anything else, and marks it with <html data-intro>.
 */
let playing: Player | null = null;
const listeners = new Set<() => void>();

/** Plays the one that index.html chose. */
export const playIntro = () => {
	const { intro } = document.documentElement.dataset;
	if (intro === undefined) return;
	// index.html could read the storage, so it can be written
	if (intro === "van") sessionStorage.setItem(STORAGE_KEYS.introSeen, "1");
	playing = (intro === "van" ? play : playReload)(() => {
		playing = null;
		delete document.documentElement.dataset.intro;
		listeners.forEach((listener) => listener());
	});
};

/** The page behind can be seen now, so the intro goes on to its end. */
export const uncover = () => playing?.uncover();

/** How much has loaded, from 0 to 1, for the cover that shows it. */
export const advance = (loaded: number) => playing?.advance?.(loaded);

export const isIntroPlaying = () => playing !== null;

/** Runs when it ends. @returns a function to stop listening. */
export const onIntroEnd = (listener: () => void) => {
	listeners.add(listener);
	return () => void listeners.delete(listener);
};
