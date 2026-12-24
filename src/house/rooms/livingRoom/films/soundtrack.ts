import type { Film } from "./film";
import { scatter } from "./ink";
import { createOrchestra, fillWithNoise, RATE } from "./orchestra";

/** What is still sounding when the film ends, in seconds. It is heard at the beginning, so that it goes round without a gap. */
const TAIL = 1.5;
const PEAK = 0.8;
const ECHO = 0.22;

/** The loudspeaker of an old television: small, warm, with a tape that wavers a little and the hum of the mains. */
const createLoudspeaker = (context: BaseAudioContext, output: AudioNode, length: number) => {
	const input = context.createGain();
	input.gain.value = 1.7;
	const valves = context.createWaveShaper();
	valves.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.9 + 0.12) - Math.tanh(0.12));
	let last: AudioNode = input.connect(valves);

	const tones: [BiquadFilterType, frequency: number, sharp: number, gain: number][] = [
		["highpass", 190, 0.8, 0], ["peaking", 430, 1.1, 4], ["peaking", 1500, 0.9, 5], ["lowpass", 3500, 0.8, 0], ["lowpass", 4600, 0.7, 0],
	];
	for (const [type, frequency, sharp, gain] of tones) {
		const filter = context.createBiquadFilter();
		filter.type = type;
		filter.frequency.value = frequency;
		filter.Q.value = sharp;
		filter.gain.value = gain;
		last = last.connect(filter);
	}

	const tape = context.createDelay(0.05);
	tape.delayTime.value = 0.008;
	last.connect(tape).connect(output);
	// Whole turns, to end as it started
	for (const [turns, depth] of [[Math.round(length * 0.55), 0.0011], [Math.round(length * 6.3), 0.00007]]) {
		const wobble = context.createOscillator();
		const amount = context.createGain();
		wobble.frequency.value = turns / length;
		amount.gain.value = depth;
		wobble.connect(amount).connect(tape.delayTime);
		wobble.start();
	}

	for (const [frequency, volume] of [[100, 0.006], [200, 0.0035]]) {
		const hum = context.createOscillator();
		const level = context.createGain();
		hum.type = "triangle";
		hum.frequency.value = frequency;
		level.gain.value = volume;
		hum.connect(level).connect(output);
		hum.start();
	}

	const crackle = context.createBufferSource();
	const highs = context.createBiquadFilter();
	const level = context.createGain();
	crackle.buffer = context.createBuffer(1, RATE, RATE);
	fillWithNoise(crackle.buffer.getChannelData(0), 1.37, (i) => (scatter(i * 0.77 + 5) > 0.9997 ? 9 : 1));
	crackle.loop = true;
	highs.type = "highpass";
	highs.frequency.value = 1500;
	level.gain.value = 0.0055;
	crackle.connect(highs).connect(level).connect(output);
	crackle.start();
	return input;
};

const record = async ({ length, echo = ECHO, score }: Film) => {
	const context = new OfflineAudioContext(1, Math.ceil((length + TAIL) * RATE), RATE);
	const mix = context.createGain();
	mix.gain.value = 0.7;
	const levels = context.createDynamicsCompressor();
	levels.threshold.value = -20;
	levels.ratio.value = 4;
	mix.connect(levels).connect(createLoudspeaker(context, context.destination, length));

	const room = context.createConvolver();
	const walls = context.createBuffer(1, RATE * 1.1, RATE);
	fillWithNoise(walls.getChannelData(0), 0.913, (i) => Math.exp((-i / RATE) * 5.5), 2);
	room.buffer = walls;
	const wet = context.createGain();
	wet.gain.value = echo;
	mix.connect(wet).connect(room).connect(levels);

	score(createOrchestra(context, mix));
	const recorded = (await context.startRendering()).getChannelData(0);
	const samples = new Float32Array(Math.round(length * RATE));
	recorded.forEach((sample, i) => (samples[i % samples.length] += sample));
	const loudest = samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
	return samples.map((sample) => (sample * PEAK) / loudest);
};

const recorded = new Map<Film["id"], Promise<Float32Array<ArrayBuffer>>>();

/** All that is heard in a film, ready to go round. It takes about half a second the first time, and only then. */
export const soundtrackOf = (film: Film) => {
	const known = recorded.get(film.id) ?? record(film);
	recorded.set(film.id, known);
	return known;
};
