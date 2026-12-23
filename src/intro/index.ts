import { STORAGE_KEYS } from "../storageKeys";
import { play, type Player } from "./play";
import "./intro.css";

/**
 * The animation that covers the first load, once per session: a van finds a
 * pothole and drops a parcel, and the road opens to show the page. index.html
 * decides whether it plays, to paint its colour before anything else, and marks
 * it with <html data-intro>.
 */
let playing: Player | null = null;
const listeners = new Set<() => void>();

/** Plays it, if index.html decided so. */
export const playIntro = () => {
	if (document.documentElement.dataset.intro === undefined) return;
	// index.html could read the storage, so it can be written
	sessionStorage.setItem(STORAGE_KEYS.introSeen, "1");
	playing = play(() => {
		playing = null;
		delete document.documentElement.dataset.intro;
		listeners.forEach((listener) => listener());
	});
};

/** The page behind can be seen now, so the intro goes on to its end. */
export const uncover = () => playing?.uncover();

export const isIntroPlaying = () => playing !== null;

/** Runs when it ends. @returns a function to stop listening. */
export const onIntroEnd = (listener: () => void) => {
	listeners.add(listener);
	return () => void listeners.delete(listener);
};
