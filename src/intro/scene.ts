import { PARCEL, parcel, van } from "./art";
import { createDrive } from "./drive";
import { easeInOut, easeOutBack, progress } from "./easing";
import { writeName } from "./name";
import type { Stage } from "./stage";
import { part, place, roadPath } from "./svg";

const PARCEL_SCALE = 1.35;
/** Between the parcel and the name. */
const GAP = 20;
const STROKE = 5;
const OPENING = { from: 2.5, to: 3.25 };

/** From the page being ready to the cover being gone. */
export const SECONDS = OPENING.to;

/**
 * All in one white line. It is drawn as a function of time: at 0 seconds the
 * page is ready; before, the van is on its way and time goes around until
 * `loopEnd`.
 */
export const buildScene = (stage: Stage) => {
	const { screen, scale, width, height, isTall, drawing } = stage;
	const ground = height * 0.56;
	const name = writeName(stage, isTall ? screen.width * 0.17 : Math.min(screen.width * 0.1, 120));
	const box = PARCEL * PARCEL_SCALE;
	const left = (width - box - GAP - name.width / scale) / 2;
	const nameLeft = left + box + GAP;
	const nameTop = ground * scale - name.height - 4 * scale;
	name.place(nameLeft * scale, nameTop);

	drawing.innerHTML = `
		<path data-part="lower" stroke="#fff" stroke-width="${STROKE}"/>
		<g data-part="upper">
			<path data-part="road" fill="none" stroke="#fff" stroke-width="${STROKE}" stroke-linejoin="round"/>
			${parcel}
			${van}
		</g>`;
	const [upper, lower, road] = ["upper", "lower", "road"].map((name) => part(drawing, name));

	const drive = createDrive(drawing, width, { ground, parcelAt: left + box / 2, parcelScale: PARCEL_SCALE });
	// Each letter comes up once the van is out of its way
	const rises = name.letters.map((letter, i) =>
		Math.max(drive.landing + i * 0.03, drive.passes(nameLeft + letter.offsetLeft / scale + 30))
	);

	return {
		loopEnd: drive.loopEnd,
		draw: (time: number) => {
			drive.draw(time);
			road.setAttribute("d", roadPath(width, ground, drive.pothole(time)));
			name.letters.forEach((letter, i) => {
				const hidden = 1 - easeOutBack(progress(time, rises[i], rises[i] + 0.42));
				letter.style.transform = `translateY(${115 * hidden}%)`;
			});

			const opening = easeInOut(progress(time, OPENING.from, OPENING.to));
			const top = ground * (1 - opening);
			const bottom = ground + (height - ground) * opening;
			place(upper, 0, top - ground);
			// Until the road opens, it would cover the pothole
			lower.setAttribute("d", opening ? `M-9 ${bottom}H${width + 9}` : "");
			stage.name.style.transform = `translateY(${(top - ground) * scale}px)`;
			if (bottom - top > STROKE) stage.open((top + STROKE / 2) * scale, (bottom - STROKE / 2) * scale);
		},
	};
};
