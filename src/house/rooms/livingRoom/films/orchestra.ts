import { scatter } from "./ink";

/** Samples per second: more than enough for an old loudspeaker. */
export const RATE = 32_000;

type Notes = readonly number[];

interface ToneOptions {
	type?: OscillatorType;
	/** Where the note slides to, and how long it takes. */
	to?: number;
	glide?: number;
	/** Seconds to reach its volume, and to stay there. */
	attack?: number;
	hold?: number;
	/** Cuts the highs from here. */
	cut?: number;
	sharp?: number;
	/** Vibrato: how many hertz it moves and how many times a second. */
	vibrato?: number;
	vibratoRate?: number;
	out?: AudioNode;
}

interface NoiseOptions {
	type?: BiquadFilterType;
	/** Where it sounds, and where it goes. */
	at?: number;
	to?: number;
	sharp?: number;
	attack?: number;
	hold?: number;
}

/** Noise that always comes out the same. */
export const fillWithNoise = (samples: Float32Array, step: number, level: (i: number) => number = () => 1, seed = 0) => {
	for (let i = 0; i < samples.length; i++) samples[i] = (scatter(i * step + seed) * 2 - 1) * level(i);
};

/** Simple instruments that write themselves down on `context`, each at its second. Nothing is recorded: it is all worked out. */
export const createOrchestra = (context: BaseAudioContext, output: AudioNode) => {
	const hiss = context.createBuffer(1, RATE * 2, RATE);
	fillWithNoise(hiss.getChannelData(0), 0.731);

	const gain = (volume: number, to: AudioNode | AudioParam = output) => {
		const node = context.createGain();
		node.gain.value = volume;
		if (to instanceof AudioParam) node.connect(to);
		else node.connect(to);
		return node;
	};
	const filter = (type: BiquadFilterType, frequency: number, sharp: number, to: AudioNode) => {
		const node = context.createBiquadFilter();
		node.type = type;
		node.frequency.value = frequency;
		node.Q.value = sharp;
		node.connect(to);
		return node;
	};
	const swell = ({ gain: volume }: GainNode, at: number, attack: number, length: number, level: number, hold: number) => {
		volume.setValueAtTime(0.0001, at);
		volume.linearRampToValueAtTime(level, at + attack);
		if (hold) volume.setValueAtTime(level, at + attack + hold);
		volume.exponentialRampToValueAtTime(0.0001, at + Math.max(length, attack + hold + 0.02));
	};
	const tone = (at: number, frequency: number, length: number, volume: number, options: ToneOptions = {}) => {
		const {
			type = "sine", to, glide = length, attack = 0.005, hold = 0, cut, sharp = 1, vibrato = 0, vibratoRate = 5.5, out = output,
		} = options;
		const level = gain(0, cut ? filter("lowpass", cut, sharp, out) : out);
		const voice = context.createOscillator();
		voice.type = type;
		voice.frequency.setValueAtTime(frequency, at);
		if (to) voice.frequency.exponentialRampToValueAtTime(to, at + glide);
		if (vibrato) {
			const wobble = context.createOscillator();
			const depth = gain(0, voice.frequency);
			wobble.frequency.value = vibratoRate;
			depth.gain.setValueAtTime(0, at);
			depth.gain.linearRampToValueAtTime(vibrato, at + Math.min(0.3, length / 2));
			wobble.connect(depth);
			wobble.start(at);
			wobble.stop(at + length + 0.05);
		}
		voice.connect(level);
		swell(level, at, attack, length, volume, hold);
		voice.start(at);
		voice.stop(at + length + 0.05);
	};
	const noise = (at: number, length: number, volume: number, options: NoiseOptions = {}) => {
		const { type = "bandpass", at: frequency = 1000, to, sharp = 1, attack = 0.002, hold = 0 } = options;
		const level = gain(0);
		const band = filter(type, frequency, sharp, level);
		band.frequency.setValueAtTime(frequency, at);
		if (to) band.frequency.exponentialRampToValueAtTime(to, at + length);
		const source = context.createBufferSource();
		source.buffer = hiss;
		source.loop = true;
		source.connect(band);
		swell(level, at, attack, length, volume, hold);
		source.start(at, scatter(at * 3.1 + frequency) * 1.8);
		source.stop(at + length + 0.05);
	};
	/** Something that speaks: `mouth` says which frequencies come out, and they open and close with it. */
	const call = (at: number, length: number, volume: number, note: number, voices: Notes, mouth: readonly Notes[], options: ToneOptions) => {
		for (const [frequency, sharp, level] of mouth) {
			const out = filter("bandpass", frequency, sharp, gain(level));
			out.frequency.setValueAtTime(frequency * 0.7, at);
			out.frequency.linearRampToValueAtTime(frequency * 1.25, at + length * 0.2);
			out.frequency.linearRampToValueAtTime(frequency * 0.75, at + length);
			for (const voice of voices) {
				tone(at, note * voice * 1.25, length, volume, {
					type: "sawtooth", to: note * voice * 0.75, attack: 0.02, hold: length * 0.6, out, ...options,
				});
			}
		}
	};

	return {
		wind: (at: number, length: number, volume: number) => {
			const band = filter("bandpass", 420, 1.6, gain(volume));
			const source = context.createBufferSource();
			const gusts = context.createOscillator();
			source.buffer = hiss;
			source.loop = true;
			gusts.frequency.value = 3 / length;
			gusts.connect(gain(190, band.frequency));
			source.connect(band);
			for (const node of [source, gusts]) {
				node.start(at);
				node.stop(at + length);
			}
		},
		pluck: (at: number, note: number, length: number, volume: number) => {
			tone(at, note, length, volume, { type: "sawtooth", cut: note * 5, sharp: 2 });
			tone(at, note * 2.003, length * 0.6, volume * 0.4, { type: "triangle" });
			noise(at, 0.03, volume * 0.5, { at: 2200 });
		},
		koto: (at: number, note: number, volume: number) => {
			tone(at, note * 1.02, 1.5, volume, { type: "triangle", to: note, glide: 0.05 });
			tone(at, note * 3, 0.4, volume * 0.25);
			noise(at, 0.02, volume * 0.6, { at: 2800 });
		},
		harp: (at: number, note: number, volume: number) => {
			tone(at, note, 1.1, volume, { type: "triangle" });
			tone(at, note * 2, 0.5, volume * 0.3);
		},
		whistle: (at: number, note: number, length: number, volume: number) => {
			tone(at, note * 0.94, length, volume, { to: note, glide: 0.07, attack: 0.05, hold: length * 0.5, vibrato: 7 });
			noise(at, length, volume * 0.5, { at: note, sharp: 14, attack: 0.05, hold: length * 0.5 });
		},
		whistleUp: (at: number, length: number, volume: number) =>
			tone(at, 420, length, volume, { to: 1700, attack: 0.03, hold: length * 0.7, vibrato: 12, vibratoRate: 9 }),
		flute: (at: number, note: number, length: number, volume: number) => {
			tone(at, note * 0.92, length, volume, { to: note, glide: 0.12, attack: 0.08, hold: length * 0.5, vibrato: 6, vibratoRate: 4.6 });
			noise(at, length, volume * 1.1, { at: note * 2, sharp: 5, attack: 0.03, hold: length * 0.3 });
		},
		harmonica: (at: number, note: number, length: number, volume: number) => {
			for (const [voice, level] of [[1, 1], [1.005, 1], [2, 0.5]]) {
				tone(at, note * voice, length, volume * level, {
					type: "square", cut: 1500, attack: 0.09, hold: length * 0.5, vibrato: 4, vibratoRate: 5,
				});
			}
		},
		brass: (at: number, note: number, length: number, volume: number) => {
			for (const voice of [1, 1.006, 2.003]) {
				tone(at, note * voice, length, volume, { type: "sawtooth", cut: note * 6 + 300, attack: 0.04, hold: length * 0.4 });
			}
		},
		pad: (at: number, notes: Notes, length: number, volume: number) => {
			for (const note of notes) {
				const options: ToneOptions = { type: "sawtooth", cut: 1800, attack: 0.06, hold: length * 0.5 };
				tone(at, note, length, volume, { ...options, vibrato: 3 });
				tone(at, note * 1.006, length, volume, options);
			}
		},
		/** Strings that cannot stay still, louder and louder. */
		tremble: (at: number, note: number, length: number, volume: number) => {
			const strokes = length * 13;
			for (let i = 0; i < strokes; i++) {
				for (const voice of [1, 1.0595]) {
					tone(at + i / 13, note * voice, 0.09, volume * (0.5 + i / strokes / 2), { type: "sawtooth", cut: 2200, attack: 0.012 });
				}
			}
		},
		bell: (at: number, note: number, length: number, volume: number) => {
			[1, 2.02, 2.76, 4.1, 5.43].forEach((voice, i) => tone(at, note * voice, length / (1 + i * 0.5), volume / (1 + i)));
			noise(at, 0.05, volume * 0.6, { at: 1400 });
		},
		steel: (at: number, volume: number) => {
			[2637, 3520, 4186].forEach((note, i) => tone(at, note, 1 - i * 0.2, volume * 0.4, { type: "triangle", to: note * 1.01 }));
			noise(at, 0.16, volume, { type: "highpass", at: 2600 });
		},
		tick: (at: number, note: number, volume: number) => {
			tone(at, note, 0.05, volume, { type: "triangle" });
			noise(at, 0.02, volume * 0.6, { at: note });
		},
		cricket: (at: number, volume: number) => {
			for (let i = 0; i < 3; i++) tone(at + i * 0.05, 3350, 0.034, volume, { attack: 0.008 });
		},
		drum: (at: number, note: number, volume: number) => {
			tone(at, note * 2.8, 0.34, volume, { to: note, glide: 0.07 });
			noise(at, 0.05, volume * 0.45, { type: "lowpass", at: 900 });
		},
		thud: (at: number, volume: number) => {
			tone(at, 130, 0.2, volume, { to: 48, glide: 0.1 });
			noise(at, 0.16, volume * 0.7, { type: "lowpass", at: 520 });
		},
		clap: (at: number, volume: number) => {
			for (const [later, length] of [[0, 0.03], [0.011, 0.13], [0.024, 0.13]]) noise(at + later, length, volume, { at: 1500, sharp: 1.2 });
		},
		hat: (at: number, volume: number) => noise(at, 0.045, volume, { type: "highpass", at: 3000 }),
		bass: (at: number, note: number, length: number, volume: number) =>
			tone(at, note, length, volume, { type: "square", cut: 760, sharp: 5, hold: length * 0.4 }),
		stab: (at: number, notes: Notes, length: number, volume: number) => {
			for (const note of notes) {
				for (const voice of [1, 1.008]) tone(at, note * voice, length, volume, { type: "sawtooth", cut: 2800 });
			}
		},
		lead: (at: number, note: number, length: number, volume: number) =>
			tone(at, note, length, volume, { type: "square", cut: 3000, attack: 0.008, hold: length * 0.5, vibrato: 5 }),
		/** Everybody at once, to keep going. */
		hey: (at: number, volume: number) => {
			for (const note of [262, 311, 392]) {
				for (const [frequency, sharp] of [[620, 7], [1750, 9]]) {
					const out = filter("bandpass", frequency, sharp, output);
					tone(at, note * 0.9, 0.24, volume, { type: "sawtooth", to: note, glide: 0.06, attack: 0.02, hold: 0.08, out });
				}
			}
		},
		referee: (at: number, length: number, volume: number) =>
			tone(at, 2350, length, volume, { type: "triangle", attack: 0.01, hold: length * 0.6, vibrato: 180, vibratoRate: 34 }),
		/** Birds taking off. */
		flap: (at: number, length: number) => {
			const beats = length * 15;
			for (let i = 0; i < beats; i++) noise(at + i / 15, 0.04, 0.07 * (1 - i / beats), { at: 900 });
		},
		whoosh: (at: number, length: number, volume: number) =>
			noise(at, length, volume, { at: 380, to: 1900, sharp: 1.6, attack: length * 0.55 }),
		pop: (at: number, volume: number) => noise(at, 0.05, volume, { at: 1300, sharp: 0.8 }),
		shot: (at: number, volume: number) => {
			noise(at, 0.05, volume, { type: "highpass", at: 700 });
			noise(at, 0.5, volume * 0.7, { type: "lowpass", at: 2600, to: 180 });
			tone(at, 210, 0.16, volume * 0.8, { to: 55 });
			noise(at + 0.19, 0.6, volume * 0.16, { type: "lowpass", at: 900 });
		},
		blast: (at: number, volume: number) => {
			tone(at, 120, 0.6, volume, { to: 32, glide: 0.4 });
			noise(at, 1.1, volume * 1.2, { type: "lowpass", at: 2600, to: 110, attack: 0.004 });
			for (let i = 0; i < 4; i++) noise(at + 0.18 + i * 0.12, 0.06, volume * 0.2, { at: 700 + i * 200 });
		},
		/** A building coming down. */
		crash: (at: number, length: number, volume: number) => {
			noise(at, length, volume, { type: "lowpass", at: 1100, to: 160, attack: 0.15 });
			for (let i = 0; i < 12; i++) {
				noise(at + scatter(i + at) * length * 0.8, 0.07, volume * 0.6, { at: 500 + scatter(i) * 1600, sharp: 3 });
			}
		},
		splash: (at: number, length: number, volume: number) => {
			noise(at, length, volume, { at: 2400, to: 500, sharp: 0.6, attack: 0.02 });
			tone(at, 160, 0.25, volume * 0.8, { to: 60 });
			for (let i = 0; i < 8; i++) tone(at + 0.3 + scatter(i) * 0.7, 500 + scatter(i + 9) * 900, 0.06, volume * 0.14, { to: 1600 });
		},
		/** An engine that has been hit. */
		whine: (at: number, length: number, volume: number) => {
			tone(at, 900, length, volume, { type: "sawtooth", to: 130, cut: 1700, hold: length * 0.8 });
			for (let i = 0; i < length * 16; i++) noise(at + i / 16, 0.03, volume * 1.4, { at: 480 });
		},
		siren: (at: number, length: number, volume: number) => {
			const options: ToneOptions = { type: "triangle", attack: 0.06, hold: 0.5 };
			for (let i = 0; i < length / 1.1; i++) {
				tone(at + i * 1.1, 480, 0.62, volume, { ...options, to: 860 });
				tone(at + i * 1.1 + 0.55, 860, 0.62, volume, { ...options, to: 480 });
			}
		},
		/** That of a rubber duck. */
		quack: (at: number, length: number, volume: number) =>
			call(at, length, volume, 330, [1, 1.02], [[1050, 5, 1], [2000, 6, 0.8]], { vibrato: 12, vibratoRate: 30 }),
		/** That of a rubber duck as big as a building. */
		roar: (at: number, length: number, volume: number) => {
			call(at, length, volume, 96, [1, 1.03, 0.5, 1.98], [[520, 4, 1], [980, 5, 1.1], [2100, 5, 0.6]], { vibrato: 9, vibratoRate: 23 });
			noise(at, length, volume * 0.8, { at: 700, to: 300, sharp: 0.8, attack: 0.05, hold: length * 0.5 });
		},
	};
};

export type Orchestra = ReturnType<typeof createOrchestra>;
