import { clamp, lerp, randomBetween, smoothstep } from "./math";

/** What a surface is made of, for the noise it makes when something lands on it. */
export type SoundMaterial = "soft" | "wood" | "plastic" | "floor" | "metal";

interface Tone {
	frequency: number;
	volume: number;
	duration: number;
	shape?: OscillatorType;
	/** Frequency at the end, for slides. */
	to?: number;
	delay?: number;
	attack?: number;
	/** Seconds it takes to get to `to`. All of it, unless it says otherwise. */
	slide?: number;
	/** Times per second it goes up and down, how far in hertz, and how far by the end. */
	wobble?: readonly [speed: number, from: number, to: number];
	/** From -1, on the left, to 1. */
	pan?: number;
	/** How much of it rings on in a great hall. */
	echo?: number;
}

interface Hiss {
	frequency: number;
	focus: number;
	volume: number;
	duration: number;
	filter?: BiquadFilterType;
	to?: number;
	delay?: number;
	attack?: number;
}

/** In each knock the softest of the two materials sets the sound. */
const KNOCK: Record<SoundMaterial, { body: number; shine: number; duration: number; softness: number }> = {
	soft: { body: 90, shine: 260, duration: 0.12, softness: 4 },
	wood: { body: 210, shine: 1100, duration: 0.09, softness: 2 },
	floor: { body: 150, shine: 800, duration: 0.1, softness: 2 },
	plastic: { body: 420, shine: 2300, duration: 0.06, softness: 1 },
	metal: { body: 760, shine: 4200, duration: 0.28, softness: 0 },
};

/** Seconds a track goes on sounding if nobody plays it, such as with the page hidden. */
const TRACK_GRACE = 0.4;

/** Something recorded that goes round and round. */
export interface Track {
	/**
	 * Keeps it sounding. To be called every frame with the second it is at and what
	 * the frame lasts.
	 * @returns the second it is at now, to keep the picture with it. It does not start over with each turn.
	 */
	play: (seconds: number, dt: number) => number;
	stop: () => void;
}

/** A finger sliding over glass. */
export interface Rub {
	/** To be called every frame while it touches. Both from 0 to 1: how fast it goes, and how wet the glass is. */
	move: (speed: number, wetness: number) => void;
	stop: () => void;
}

/** Notes of the achievements, one more for each star. */
const TUNE = [1047, 1319, 1568, 1760, 2093];
/** How much louder the sounds of the achievements are: they have to be heard over the room. */
const PRIZE = 1.4;
/** Achievements in a row sound higher and higher: semitones from one to the next, and how many times it rises. */
const RISE = { step: 2, most: 4 };
/** `turn` is the place of an achievement among the ones won in a row, from 0. */
const rise = (turn: number) => 2 ** ((Math.min(turn, RISE.most) * RISE.step) / 12);

/** The bells of a discovery, one answering the other: pitch, seconds after the first and side. */
const CHIMES = [[784, 0, -0.5], [1175, 0.17, 0.45], [1568, 0.36, -0.25], [2349, 0.6, 0.3]] as const;
/** Seconds the great hall goes on ringing. */
const HALL = 3;

/** Seconds a rub goes on if nobody moves it. */
const RUB_GRACE = 0.1;

/** Sounds made on the fly, with no audio files to download. */
export class Sound {
	muted = false;
	private context?: AudioContext;
	private output?: AudioNode;
	private volume?: GainNode;
	private isHushed = false;
	private noise?: AudioBuffer;
	/** Made the first time something echoes. */
	private hall?: ConvolverNode;
	private lastKnock = 0;
	/** It has just been allowed, and it will be running in a moment. */
	private isWaking = false;

	/** Browsers only allow audio after a gesture: call it from one, or with `isGesture` false to try without it. */
	wake(isGesture = true) {
		if (!this.context) {
			this.context = new AudioContext();
			this.connect(this.context);
			this.noise = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate);
			const samples = this.noise.getChannelData(0);
			for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
		}
		if (this.context.state === "running") return;
		// Putting a finger down is not yet a gesture for some browsers: lifting it is
		this.isWaking = isGesture && (navigator.userActivation?.hasBeenActive ?? true);
		const done = () => {
			this.isWaking = false;
		};
		// It fails if the house closes before it is allowed
		this.context.resume().then(done, done);
	}

	/** Fades out what is playing, and lets nothing else be heard until `endHush`. */
	hush() {
		this.isHushed = true;
		if (!this.context) return;
		this.volume!.gain.setTargetAtTime(0, this.context.currentTime, 0.03);
		// What comes later goes through a new one: some of the old sounds are long
		this.connect(this.context);
	}

	endHush() {
		this.isHushed = false;
	}

	knock(on: SoundMaterial, strength = 2, by: SoundMaterial = "plastic") {
		const now = performance.now();
		if (now - this.lastKnock < 28) return;
		this.lastKnock = now;
		const softest = KNOCK[on].softness >= KNOCK[by].softness ? KNOCK[on] : KNOCK[by];
		const volume = clamp(strength / 16, 0.03, 0.6);
		const pitch = randomBetween(0.88, 1.14);
		this.tone({
			frequency: softest.body * pitch, to: softest.body * pitch * 0.6, volume,
			duration: softest.duration * 1.3, shape: "triangle",
		});
		this.hiss({
			frequency: softest.shine * pitch, focus: 1.4, volume: volume * 0.8, duration: softest.duration * 0.6,
		});
	}

	pickUp() {
		this.tone({ frequency: 520, to: 820, volume: 0.12, duration: 0.06, shape: "triangle" });
		this.hiss({ frequency: 3000, focus: 2, volume: 0.06, duration: 0.03 });
	}

	tick() {
		this.tone({ frequency: 1250, volume: 0.06, duration: 0.03, shape: "square" });
	}

	swap() {
		this.tone({ frequency: 500, to: 760, volume: 0.12, duration: 0.09, shape: "triangle" });
		this.tone({ frequency: 760, to: 500, volume: 0.12, duration: 0.1, shape: "triangle", delay: 0.09 });
	}

	whoosh(speed: number) {
		this.hiss({
			frequency: 400, to: 1700, focus: 0.8, volume: clamp(speed / 60, 0.06, 0.3), duration: 0.28, attack: 0.06,
		});
	}

	note(frequency: number, volume = 0.2) {
		this.tone({ frequency, volume, duration: 0.5, shape: "triangle" });
		this.tone({ frequency: frequency * 3.01, volume: volume * 0.25, duration: 0.25 });
	}

	/** A string or a key. `delay` lets a tune be handed over a little early. */
	pluck(frequency: number, volume: number, seconds: number, delay = 0) {
		this.tone({ frequency, volume, duration: seconds, shape: "triangle", delay, attack: 0.006 });
		this.tone({ frequency: frequency * 2, volume: volume * 0.3, duration: seconds * 0.5, delay });
	}

	/** The square voice of an old console. */
	chip(frequency: number, volume: number, seconds: number, delay = 0) {
		this.tone({ frequency, volume, duration: seconds, shape: "square", delay, attack: 0.004 });
	}

	/** Brushes on a snare drum. */
	brush(delay = 0) {
		this.hiss({ frequency: 5200, focus: 0.7, volume: 0.05, duration: 0.07, delay, attack: 0.01 });
	}

	/** Burning wood, or a needle on an old record. */
	crackle() {
		for (let i = 0; i < 4; i++) {
			this.hiss({ frequency: randomBetween(1400, 4200), focus: 3, volume: randomBetween(0.05, 0.16), duration: 0.02, delay: randomBetween(0, 0.35) });
		}
	}

	/** Something new in the sky: glass bells from side to side, far into the night. */
	discovery() {
		CHIMES.forEach(([frequency, delay, pan], i) => {
			const volume = 0.09 - i * 0.012;
			const chime = { delay, pan, echo: 0.8, attack: 0.006 };
			this.tone({ ...chime, frequency, volume, duration: 2.4 });
			// The partials of a bell are not those of a string
			this.tone({ ...chime, frequency: frequency * 2.76, volume: volume * 0.22, duration: 0.9 });
			this.tone({ ...chime, frequency: frequency * 5.4, volume: volume * 0.07, duration: 0.35, echo: 0.6 });
			// Almost the same note from the other side, so that it shimmers
			this.tone({ ...chime, frequency: frequency + 1.7, volume: volume * 0.5, duration: 2.2, pan: -pan });
		});
	}

	/** The strike of a tall clock. */
	bell() {
		for (const [ratio, volume] of [[1, 0.22], [2.02, 0.1], [2.98, 0.06]]) {
			this.tone({ frequency: 233 * ratio, volume, duration: 2.2 / ratio });
		}
	}

	/** A heavy switch. */
	clunk() {
		this.tone({ frequency: 130, to: 70, volume: 0.45, duration: 0.09, shape: "square" });
		this.hiss({ frequency: 1800, focus: 1.5, volume: 0.35, duration: 0.05 });
		this.hiss({ frequency: 900, focus: 2, volume: 0.3, duration: 0.06, delay: 0.07 });
	}

	/** Old hinges. */
	creak() {
		this.tone({ frequency: 190, to: 330, volume: 0.05, duration: 0.45, shape: "sawtooth", attack: 0.08 });
		this.hiss({ frequency: 900, to: 1500, focus: 6, volume: 0.12, duration: 0.45, attack: 0.05 });
	}

	drip() {
		this.tone({ frequency: 1500, to: 700, volume: 0.05, duration: 0.07 });
	}

	/** Running water, steam or something toasting. */
	fizz(volume: number, seconds: number) {
		this.hiss({ frequency: 2600, focus: 0.5, volume, duration: seconds, attack: 0.05 });
	}

	/** A television with no signal. */
	snow(seconds: number) {
		this.hiss({ frequency: 3400, focus: 0.3, volume: 0.3, duration: seconds, attack: 0.01 });
	}

	/** A syllable of a language nobody speaks here. */
	babble() {
		const pitch = 150 * 2 ** (Math.floor(randomBetween(0, 7)) / 12);
		this.tone({ frequency: pitch, to: pitch * randomBetween(0.8, 1.4), volume: 0.07, duration: 0.11, shape: "sawtooth", attack: 0.015 });
		this.hiss({ frequency: randomBetween(600, 2100), focus: 5, volume: 0.09, duration: 0.09, attack: 0.015 });
	}

	/** Water going down a drain. */
	gurgle() {
		const pitch = randomBetween(170, 260);
		this.tone({ frequency: pitch, to: pitch * 1.9, volume: 0.13, duration: 0.13 });
		this.tone({ frequency: pitch * 0.8, to: pitch * 1.5, volume: 0.1, duration: 0.12, delay: 0.14 });
		this.hiss({ frequency: 700, focus: 1, volume: 0.07, duration: 0.3 });
	}

	/** An electric motor. */
	hum(seconds: number) {
		this.tone({ frequency: 110, volume: 0.09, duration: seconds, attack: 0.1, shape: "triangle" });
	}

	/** The bell of a microwave. */
	ding() {
		this.tone({ frequency: 2093, volume: 0.2, duration: 0.9 });
		this.tone({ frequency: 4186, volume: 0.05, duration: 0.5 });
	}

	/** A spring letting go. */
	pop() {
		this.tone({ frequency: 240, to: 900, volume: 0.25, duration: 0.12, shape: "triangle" });
		this.hiss({ frequency: 2400, focus: 1, volume: 0.2, duration: 0.05 });
	}

	/** A kettle that has started to boil. */
	whistle(seconds: number) {
		this.tone({ frequency: 1500, to: 2350, volume: 0.07, duration: seconds, attack: 0.5 });
		this.fizz(0.08, seconds);
	}

	/** A van going by. `pitch` is how its revs change: below 1 it is stopping. */
	motor(seconds: number, pitch: number) {
		this.tone({ frequency: 62, to: 62 * pitch, volume: 0.16, duration: seconds, attack: 0.6, shape: "sawtooth" });
		this.hiss({ frequency: 300, to: 300 * pitch, focus: 0.6, volume: 0.22, duration: seconds, attack: 0.8, filter: "lowpass" });
	}

	/** The power goes, and what was running stops. */
	outage() {
		this.tone({ frequency: 90, to: 38, volume: 0.35, duration: 0.5 });
	}

	/** A bad contact. */
	buzz() {
		this.tone({ frequency: 100, to: 98, volume: 0.12, duration: 0.16, shape: "sawtooth" });
		this.hiss({ frequency: 4200, to: 3000, focus: 2, volume: 0.16, duration: 0.1 });
	}

	/** Almost silence. */
	stillness() {
		this.tone({ frequency: 46, to: 44, volume: 0.2, duration: 2.6, attack: 1 });
	}

	/** Warm air on cold glass. */
	mist() {
		this.hiss({ frequency: 1500, to: 500, focus: 0.8, volume: 0.18, duration: 2.4, attack: 0.7 });
	}

	/** A finger on wet glass. */
	squeak() {
		this.tone({ frequency: 1500, to: randomBetween(1900, 2400), volume: 0.03, duration: 0.2, attack: 0.04 });
		this.hiss({ frequency: 2600, to: 3600, focus: 9, volume: 0.12, duration: 0.24, attack: 0.04 });
	}

	/** A fingertip landing on glass. Mist muffles it. */
	glassTap(wetness: number) {
		const pitch = randomBetween(0.94, 1.06) * lerp(1, 0.72, wetness);
		this.tone({ frequency: 310 * pitch, to: 190 * pitch, volume: 0.3, duration: 0.07 });
		this.tone({ frequency: 2150 * pitch, volume: lerp(0.09, 0.04, wetness), duration: 0.12 });
		this.tone({ frequency: 3480 * pitch, volume: lerp(0.05, 0.015, wetness), duration: 0.08 });
		this.hiss({ frequency: 2600 * pitch, focus: 1.2, volume: 0.12, duration: 0.03 });
	}

	/** Starts silent, and sounds as the finger moves. */
	glassRub(): Rub {
		const { context } = this;
		if (!context || this.isHushed) return { move: () => {}, stop: () => {} };
		const skin = context.createBufferSource();
		skin.buffer = this.noise!;
		skin.loop = true;
		const shaper = context.createBiquadFilter();
		shaper.type = "bandpass";
		shaper.Q.value = 1.6;
		const squeal = context.createOscillator();
		squeal.type = "triangle";
		const [skinGain, squealGain] = [context.createGain(), context.createGain()];
		skinGain.gain.value = squealGain.gain.value = 0;
		skin.connect(shaper).connect(skinGain).connect(this.output!);
		squeal.connect(squealGain).connect(this.output!);
		skin.start(0, Math.random());
		squeal.start();
		const tend = (param: AudioParam, value: number, seconds: number) => {
			param.cancelScheduledValues(context.currentTime);
			param.setTargetAtTime(value, context.currentTime, seconds);
		};
		const sound = (gain: AudioParam, level: number) => {
			tend(gain, this.muted ? 0 : level, 0.025);
			gain.setTargetAtTime(0, context.currentTime + RUB_GRACE, 0.03);
		};
		return {
			move: (speed, wetness) => {
				// Skin catches on the glass and lets go, never at the same pitch
				tend(shaper.frequency, lerp(700, 2300, speed) * randomBetween(0.9, 1.1), 0.03);
				tend(squeal.frequency, lerp(780, 1750, speed) * randomBetween(0.95, 1.05), 0.04);
				sound(skinGain.gain, Math.sqrt(speed) * lerp(0.38, 0.45, wetness));
				sound(squealGain.gain, smoothstep(speed, 0.12, 0.6) * lerp(0.01, 0.075, wetness));
			},
			stop: () => {
				tend(skinGain.gain, 0, 0.02);
				tend(squealGain.gain, 0, 0.02);
				skin.stop(context.currentTime + 0.15);
				squeal.stop(context.currentTime + 0.15);
			},
		};
	}

	/** Two short beeps. */
	horn() {
		for (const delay of [0, 0.2]) {
			this.tone({ frequency: 392, volume: 0.13, duration: 0.16, shape: "square", delay });
			this.tone({ frequency: 494, volume: 0.13, duration: 0.16, shape: "square", delay });
		}
	}

	/** Adhesive tape coming off cardboard. */
	rip() {
		this.hiss({ frequency: 2200, to: 4200, focus: 0.7, volume: 0.2, duration: 0.08 });
	}

	/** A sheet of paper turning over: it rises, and falls with a slap. */
	rustle(isForward: boolean, seconds: number) {
		const [low, high] = isForward ? [1500, 3800] : [3200, 1700];
		this.hiss({ frequency: low, to: high, focus: 0.7, volume: 0.1, duration: seconds * 0.6, attack: seconds * 0.15 });
		this.hiss({ frequency: high, focus: 0.7, volume: 0.13, duration: seconds * 0.3, attack: seconds * 0.12, delay: seconds * 0.6 });
	}

	boom() {
		this.tone({ frequency: 120, to: 32, volume: 0.7, duration: 0.9 });
		this.hiss({ frequency: 700, to: 90, focus: 0.4, volume: 0.35, duration: 0.6, filter: "lowpass" });
	}

	/** Far away and long. */
	thunder(volume = 1) {
		this.hiss({ frequency: 260, to: 60, focus: 0.3, volume: 0.5 * volume, duration: 3.2, filter: "lowpass", attack: 0.25 });
		this.tone({ frequency: 58, to: 30, volume: 0.3 * volume, duration: 2.4, attack: 0.3 });
	}

	fanfare(root = 523) {
		[0, 4, 7, 12, 16].forEach((semitones, i) => {
			const frequency = root * 2 ** (semitones / 12);
			this.tone({ frequency, volume: 0.16, duration: 0.5, shape: "triangle", delay: i * 0.075 });
			this.tone({ frequency: frequency * 2, volume: 0.05, duration: 0.4, delay: i * 0.075 });
		});
	}

	/** The strip of an achievement comes in: paper, a cork and a xylophone. It lasts as its animation does. */
	achievement(stars: number, turn: number) {
		const pitch = rise(turn);
		this.hiss({ frequency: 700, to: 2600, focus: 0.8, volume: 0.1 * PRIZE, duration: 0.3, attack: 0.12 });
		this.tone({ frequency: 260 * pitch, to: 950 * pitch, volume: 0.34 * PRIZE, duration: 0.07, shape: "triangle", delay: 0.47 });
		this.hiss({ frequency: 1700, focus: 0.8, volume: 0.2 * PRIZE, duration: 0.03, delay: 0.47 });
		const tune = [523, ...TUNE.slice(0, stars)];
		tune.forEach((frequency, i) => this.xylophone(frequency * pitch, 0.22 * PRIZE, 0.6 + i * 0.1));
		this.xylophone((stars > 2 ? 1568 : 1047) * pitch, 0.24 * PRIZE, 0.63 + tune.length * 0.1);
	}

	/** A stamp stretches, comes off and flies away with a slide whistle. */
	stampFlight(turn: number) {
		const pitch = rise(turn);
		this.tone({ frequency: 210 * pitch, to: 330 * pitch, volume: 0.035 * PRIZE, duration: 0.19, shape: "sawtooth", attack: 0.03 });
		this.tone({
			frequency: 480 * pitch, to: 1750 * pitch, volume: 0.077 * PRIZE, duration: 0.1, delay: 0.23, attack: 0.53, slide: 0.63,
			wobble: [9, 6, 34],
		});
	}

	/** The button takes the blow like a spring, and bounces twice. */
	stampLanding(turn: number, isCalm: boolean) {
		const pitch = rise(turn);
		if (isCalm) return this.xylophone(784 * pitch, 0.12 * PRIZE);
		this.hiss({ frequency: 900, focus: 0.8, volume: 0.2 * PRIZE, duration: 0.03 });
		for (const [delay, from, to, volume, duration, wobble] of [
			[0, 165, 300, 0.34, 0.42, [23, 60, 10]], [0.346, 240, 400, 0.19, 0.24, [28, 55, 8]], [0.598, 330, 500, 0.1, 0.15, [33, 45, 5]],
		] as const) {
			this.tone({ frequency: from * pitch, to: to * pitch, volume: volume * PRIZE, duration, shape: "triangle", delay, wobble });
		}
	}

	/** Something longer that has been worked out before, in a single channel. */
	track(samples: Float32Array<ArrayBuffer>, rate: number, volume: number): Track {
		let playing: { context: AudioContext; source: AudioBufferSourceNode; gain: GainNode; startedAt: number } | undefined;
		let silentAt = 0;
		const stop = () => {
			playing?.source.stop();
			playing?.gain.disconnect();
			playing = undefined;
		};
		const start = (context: AudioContext, seconds: number) => {
			const source = context.createBufferSource();
			source.buffer = context.createBuffer(1, samples.length, rate);
			source.buffer.copyToChannel(samples, 0);
			source.loop = true;
			const gain = context.createGain();
			source.connect(gain).connect(this.output!);
			source.start(0, seconds % source.buffer.duration);
			return { context, source, gain, startedAt: context.currentTime - seconds };
		};
		return {
			play: (seconds, dt) => {
				const { context } = this;
				if (context?.state !== "running") return seconds + dt;
				const now = context.currentTime;
				if (playing && (playing.context !== context || now > silentAt)) stop();
				playing ??= start(context, seconds);
				silentAt = now + TRACK_GRACE;
				const level = this.muted || this.isHushed ? 0 : volume;
				playing.gain.gain.cancelScheduledValues(now);
				playing.gain.gain.setValueAtTime(level, now);
				playing.gain.gain.setValueAtTime(0, silentAt);
				return now - playing.startedAt;
			},
			stop,
		};
	}

	dispose() {
		void this.context?.close();
		this.context = undefined;
	}

	/** With the audio still blocked, sounds would wait and be heard all at once later on. */
	private get isSilent() {
		return this.muted || this.isHushed || (this.context?.state !== "running" && !this.isWaking);
	}

	private connect(context: AudioContext) {
		const limiter = context.createDynamicsCompressor();
		const volume = context.createGain();
		volume.gain.value = 0.55;
		limiter.connect(volume).connect(context.destination);
		this.output = limiter;
		this.volume = volume;
		// What was ringing stays behind with the old one
		this.hall = undefined;
	}

	/** Where to send a sound to put it to one side, and to let it ring on. */
	private place(pan: number, echo: number) {
		const context = this.context!;
		const panner = context.createStereoPanner();
		panner.pan.value = pan;
		panner.connect(this.output!);
		if (echo) {
			const send = context.createGain();
			send.gain.value = echo;
			panner.connect(send).connect((this.hall ??= this.buildHall()));
		}
		return panner;
	}

	/** A hall that does not exist: noise that dies away, a different one for each ear. */
	private buildHall() {
		const context = this.context!;
		const ringing = context.createBuffer(2, context.sampleRate * HALL, context.sampleRate);
		for (let ear = 0; ear < ringing.numberOfChannels; ear++) {
			const samples = ringing.getChannelData(ear);
			for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 2.8;
		}
		const hall = context.createConvolver();
		hall.buffer = ringing;
		hall.connect(this.output!);
		return hall;
	}

	private xylophone(frequency: number, volume: number, delay = 0) {
		this.tone({ frequency, volume, duration: 0.28, delay });
		this.tone({ frequency: frequency * 3, volume: volume * 0.3, duration: 0.09, delay });
		this.hiss({ frequency: 2600, focus: 0.8, volume: volume * 0.3, duration: 0.012, delay });
	}

	private tone({ frequency, volume, duration, shape = "sine", to, delay = 0, attack = 0.003, slide = duration, wobble, pan, echo = 0 }: Tone) {
		if (!this.context || this.isSilent) return;
		const start = this.context.currentTime + delay;
		const source = this.context.createOscillator();
		source.type = shape;
		source.frequency.setValueAtTime(frequency, start);
		if (to) source.frequency.exponentialRampToValueAtTime(to, start + slide);
		if (wobble) {
			const [speed, from, end] = wobble;
			const swing = this.context.createOscillator();
			const reach = this.context.createGain();
			swing.frequency.value = speed;
			reach.gain.setValueAtTime(from, start);
			reach.gain.linearRampToValueAtTime(end, start + slide);
			swing.connect(reach).connect(source.frequency);
			swing.start(start);
			swing.stop(start + duration + attack + 0.05);
		}
		const into = pan === undefined && !echo ? this.output! : this.place(pan ?? 0, echo);
		source.connect(this.envelope(volume, attack, duration, start, into));
		source.start(start);
		source.stop(start + duration + attack + 0.05);
	}

	private hiss({ frequency, focus, volume, duration, filter = "bandpass", to, delay = 0, attack = 0.002 }: Hiss) {
		if (!this.context || this.isSilent) return;
		const start = this.context.currentTime + delay;
		const source = this.context.createBufferSource();
		source.buffer = this.noise!;
		source.loop = true;
		const shaper = this.context.createBiquadFilter();
		shaper.type = filter;
		shaper.Q.value = focus;
		shaper.frequency.setValueAtTime(frequency, start);
		if (to) shaper.frequency.exponentialRampToValueAtTime(to, start + duration);
		source.connect(shaper).connect(this.envelope(volume, attack, duration, start));
		source.start(start, Math.random());
		source.stop(start + duration + attack + 0.05);
	}

	private envelope(volume: number, attack: number, decay: number, start: number, into: AudioNode = this.output!) {
		const gain = this.context!.createGain();
		gain.gain.setValueAtTime(0, start);
		gain.gain.linearRampToValueAtTime(volume, start + attack);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
		gain.connect(into);
		return gain;
	}
}
