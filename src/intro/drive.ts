import { clamp, easeOut, easeOutBack, lerp, progress } from "./easing";
import { PARCEL, WHEELBASE } from "./art";
import { part, place } from "./svg";

/** Units per second. */
const SPEED = 420;
/** The van looks the same again after this distance, so that the drive can last as long as needed. */
const STRETCH = 520;
/** Seconds the van takes to cover it. */
export const PERIOD = STRETCH / SPEED;
/** When the front wheel falls into the pothole. */
const FRONT_HIT = 0.55;
const REAR_HIT = FRONT_HIT + WHEELBASE / SPEED;
/** When the parcel leaves the van. */
const DROP = REAR_HIT + 0.08;
const ROLL_SECONDS = 0.97;
const POTHOLE = SPEED * FRONT_HIT + WHEELBASE;
/** Whole turns of the wheels and shakes of the engine in a stretch, for it to repeat without a jump. */
const WHEEL_TURNS = 5;
const SHAKES = 7;

/** What the parcel does in the air: seconds, height it starts from and how much it rises. */
const HOPS = [
	{ seconds: 0.5, from: 60, rise: 100 },
	{ seconds: 0.3, from: 0, rise: 34 },
	{ seconds: 0.17, from: 0, rise: 9 },
];

/** A wheel goes down into the pothole and jumps out. Down is positive. */
const wheelHeight = (since: number, jump: number) => {
	if (since < 0 || since > 0.36) return 0;
	if (since < 0.07) return 7 * Math.sin((Math.PI * since) / 0.07);
	const air = (since - 0.07) / 0.29;
	return -jump * 4 * air * (1 - air);
};

/** One end of the body follows its wheel on a soft spring. */
const bodyHeight = (since: number, jump: number) => {
	if (since < 0) return 0;
	if (since < 0.07) return 5 * Math.sin((Math.PI * since) / 0.07);
	return -jump * Math.exp(-5 * (since - 0.07)) * Math.sin((since - 0.07) * 11);
};

interface DriveOptions {
	/** The height of the road on the screen. */
	ground: number;
	/** Where the parcel ends up, across the screen. */
	parcelAt: number;
	/** The size of the parcel once it is still. */
	parcelScale: number;
}

/** The van meets a pothole and drops a parcel, while the camera goes from one to the other. */
export const createDrive = (drawing: SVGSVGElement, width: number, options: DriveOptions) => {
	const { ground, parcelAt, parcelScale } = options;
	const van = part(drawing, "van");
	const body = part(drawing, "body");
	const door = part(drawing, "door");
	const wheels = [part(drawing, "rear"), part(drawing, "fore")];
	const parcel = part(drawing, "parcel");

	const vanAt = (width - WHEELBASE) / 2;
	const parcelEnd = SPEED * DROP + clamp(230 + parcelAt - vanAt, 60, 340);
	const cameraFrom = SPEED * DROP - vanAt;
	const cameraTo = parcelEnd - parcelAt;

	const vanX = (time: number) => SPEED * time + 260 * Math.max(0, time - DROP - 0.05) ** 2;

	/** The left edge of the screen. After the drop it brakes to a stop in a second. */
	const camera = (time: number) => {
		if (time < DROP) return SPEED * time - vanAt;
		const t = clamp(time - DROP);
		return (
			(2 * t ** 3 - 3 * t ** 2 + 1) * cameraFrom +
			(t ** 3 - 2 * t ** 2 + t) * SPEED +
			(3 * t ** 2 - 2 * t ** 3) * cameraTo
		);
	};

	const drawVan = (time: number) => {
		const x = vanX(time);
		const [rear, fore] = [time - REAR_HIT, time - FRONT_HIT];
		const turn = (x / STRETCH) * WHEEL_TURNS * 360;
		place(van, x - camera(time), ground);
		place(wheels[0], 0, -17 + wheelHeight(rear, 15), turn);
		place(wheels[1], WHEELBASE, -17 + wheelHeight(fore, 9), turn);
		const [rearY, foreY] = [bodyHeight(rear, 24), bodyHeight(fore, 15)];
		const shake = Math.sin((time / PERIOD) * SHAKES * Math.PI * 2) * 0.7;
		place(body, 0, rearY + shake, (Math.atan2(foreY - rearY, WHEELBASE) * 180) / Math.PI);
		place(door, -41, -112, 95 * easeOutBack(progress(time, DROP - 0.05, DROP + 0.2)));
	};

	const drawParcel = (time: number) => {
		const since = time - DROP;
		parcel.style.visibility = since < 0 ? "hidden" : "visible";
		if (since < 0) return;
		let left = since;
		let height = 0;
		for (const { seconds, from, rise } of HOPS) {
			if (left < seconds) {
				const t = left / seconds;
				height = from * (1 - t) + 4 * rise * t * (1 - t);
				break;
			}
			left -= seconds;
		}
		const turn = -360 * (1 - easeOut(clamp(since / 0.8)));
		const angle = (turn * Math.PI) / 180;
		const half = PARCEL / 2;
		// Turned, it stands on a corner
		const corner = half * (Math.abs(Math.sin(angle)) + Math.abs(Math.cos(angle)) - 1);
		const size = lerp(0.8, parcelScale, clamp(since / 0.5));
		const squash = since > ROLL_SECONDS ? 0.12 * Math.exp(-9 * left) * Math.cos(left * 26) : 0;
		const x = lerp(SPEED * DROP - 40, parcelEnd, 1 - (1 - clamp(since / ROLL_SECONDS)) ** 1.6);
		place(parcel, x - camera(time), ground - (height + corner + half) * size, turn, size * (1 + squash), size * (1 - squash));
	};

	return {
		/** When the parcel first touches the ground. */
		landing: DROP + HOPS[0].seconds,
		/** The last moment with the pothole still out of sight. */
		loopEnd: (POTHOLE - 15 - width + vanAt) / SPEED,
		/** Where the pothole is on the screen. */
		pothole: (time: number) => POTHOLE - camera(time),
		/** When the back of the van leaves behind a point of the screen. */
		passes: (x: number) => {
			let time = DROP;
			while (time < 3 && vanX(time) - camera(time) - 40 < x) time += 0.01;
			return time;
		},
		draw: (time: number) => {
			drawVan(time);
			drawParcel(time);
		},
	};
};
