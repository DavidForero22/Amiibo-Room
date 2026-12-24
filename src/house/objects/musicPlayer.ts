import type { LiveRoom } from "../engine/LiveRoom";
import { randomPick } from "../engine/math";
import { SONGS, type Song, type SongId } from "./songs";

/** Times a song goes round before it ends. */
const ROUNDS = 5;
/** Notes are handed to the sound card this many seconds early, so they keep time. */
const AHEAD = 0.1;

export interface MusicPlayer {
	readonly isOn: boolean;
	start: (song: SongId) => void;
	stop: () => void;
}

interface MusicPlayerOptions {
	/** The song ended by itself. */
	onEnd?: () => void;
	/** Twice in every bar. */
	onBeat?: () => void;
}

/** Plays songs in a room, and the figures in it hop to the beat. */
export const createMusicPlayer = (room: LiveRoom, { onEnd, onBeat }: MusicPlayerOptions = {}): MusicPlayer => {
	const { sound, tweens } = room;
	let song: Song | undefined;
	let step = 0;
	let nextAt = 0;

	/** Straight up and just a little, so that nobody falls over. */
	const hop = () => {
		if (tweens.reducedMotion) return;
		const standing = room.figures.filter((figure) => !figure.isGuided && figure.isUpright);
		for (let i = 0; i < Math.min(3, standing.length); i++) {
			const { body } = randomPick(standing);
			if (Math.abs(body.linvel().y) < 0.1) body.applyImpulse({ x: 0, y: body.mass() * 1.5, z: 0 }, true);
		}
	};

	/** Plays one step of the song, `delay` seconds from now. */
	const playStep = ({ bars, strum, brush, step: length, isChip }: Song, delay: number) => {
		const beat = step % strum.length;
		const { lead, bass, chord } = bars[Math.floor(step / strum.length) % bars.length];
		if (lead[beat] && isChip) sound.chip(pitch(lead[beat]), 0.05, length * 1.8, delay);
		else if (lead[beat]) sound.pluck(pitch(lead[beat]), 0.13, length * 3, delay);
		if (bass[beat]) sound.pluck(pitch(bass[beat]), 0.24, length * 2.4, delay);
		if (strum[beat]) for (const note of chord) sound.pluck(pitch(note), 0.045, length * 1.6, delay);
		if (brush[beat]) sound.brush(delay);
		if (beat === 0 || beat === strum.length / 2) {
			hop();
			onBeat?.();
		}
	};

	room.onFrame(() => {
		while (song && nextAt < room.time + AHEAD) {
			if (step >= song.bars.length * song.strum.length * ROUNDS) {
				song = undefined;
				onEnd?.();
				return;
			}
			playStep(song, Math.max(0, nextAt - room.time));
			step++;
			nextAt += song.step;
		}
	});

	return {
		get isOn() {
			return song !== undefined;
		},
		start: (id) => {
			song = SONGS[id];
			step = 0;
			nextAt = room.time + 0.4;
		},
		stop: () => (song = undefined),
	};
};

const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12);
