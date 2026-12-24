import type { LiveRoom } from "../../engine/LiveRoom";
import type { Track } from "../../engine/sound";
import { RATE, soundtrackOf, type Film } from "./films";
import type { Context } from "./films/film";
import { drawTestCard } from "./televisionPicture";

/** Seconds of snow until the picture comes, and how much of it there is each time the film starts over. */
const TRACKING = { first: 0.7, again: 0.35, amount: 0.4 };
const VOLUME = 0.42;

/** Whatever is in the slot of the television, shown over and over. Without a tape there is a test card. */
export const createPlayer = (room: LiveRoom) => {
	let film: Film | undefined;
	/** Since it was put in, without starting over with each turn. */
	let seconds = 0;
	let round = 0;
	let luck = 0;
	let track: Track | undefined;
	/** Seconds seen of each film. */
	const seen = new Map<Film, number>();
	const stop = () => track?.stop();
	// So that it does not go on in the next room
	room.materials.keep({ dispose: stop });

	return {
		load: (next: Film) => {
			film = next;
			seconds = round = 0;
			luck = Math.random();
			room.sound.snow(TRACKING.first);
			void soundtrackOf(next).then((samples) => {
				if (film === next) track = room.sound.track(samples, RATE, VOLUME);
			});
		},
		unload: () => {
			stop();
			film = track = undefined;
		},
		pause: stop,
		/** To be called every frame while it can be seen. */
		play: (dt: number) => {
			if (!film) return;
			const before = seconds;
			seconds = track?.play(seconds, dt) ?? seconds + dt;
			if (Math.floor(seconds / film.length) > round) {
				round = Math.floor(seconds / film.length);
				luck = Math.random();
			}
			const watched = seen.get(film) ?? 0;
			if (watched >= film.length) return;
			seen.set(film, watched + seconds - before);
			if (seen.get(film)! >= film.length) room.achieve("movieNight", film.id);
		},
		isPlaying: () => film !== undefined,
		glow: () => film?.glow,
		/** How much snow there is over the picture, from 0 to 1. */
		snow: () => {
			if (!film) return 0;
			if (seconds < TRACKING.first) return Math.min(1, (TRACKING.first - seconds) * 5);
			return Math.max(0, 1 - (seconds % film.length) / TRACKING.again) * TRACKING.amount;
		},
		draw: (context: Context) => {
			if (!film) return drawTestCard(context);
			context.save();
			film.draw(context, seconds % film.length, { isCalm: room.tweens.reducedMotion, luck, text: room.text });
			context.restore();
		},
	};
};
