import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

/** The quill is drawn like a flip book: a few drawings, each traced a little differently. */
const FRAMES = 6;
const FRAME_MS = 70;
/** Frames it goes on writing for, before it rests. */
const WRITING = 12;
const LEAN = [-7, 4, -2, 7, -5, 2];

/** What the hand is off by, so that no two drawings are the same. */
const shake = (frame: number, point: number) => (((frame * 37 + point * 61) % 11) - 5) * 0.28;

/** The line of ink up to where the nib is. */
const inkUpTo = (end: number) =>
	Array.from({ length: Math.floor((end - 4) / 2.5) + 1 }, (_, i) => {
		const x = Math.min(end, 4 + i * 2.5);
		return `${i ? "L" : "M"}${x} ${(56 + Math.sin(x * 0.62) * 2.4).toFixed(1)}`;
	}).join("");

const Quill: React.FC<{ frame: number }> = ({ frame }) => {
	const nib = 9 + frame * 6.5;
	const j = (point: number) => shake(frame, point);

	return (
		<svg viewBox="0 0 90 62" aria-hidden="true">
			<path className="found-ink" d={inkUpTo(nib)} />
			<g transform={`translate(${nib} ${frame % 2 ? 53.5 : 55}) rotate(${LEAN[frame]})`}>
				<path className="found-vane" d={`M7 -13C${7 + j(1)} -30 ${18 + j(2)} -46 ${39 + j(3)} -53C${42 + j(4)} -38 ${33 + j(5)} -22 ${11 + j(6)} -16Z`} />
				<path d={`M0 0C${7 + j(7)} -16 ${19 + j(8)} -34 ${39 + j(3)} -53`} />
				<path d={`M15 -28L${27 + j(9)} -27M21 -37L${33 + j(10)} -38M27 -44L${36 + j(11)} -46M11 -21L${20 + j(12)} -19`} />
			</g>
		</svg>
	);
};

interface Props {
	reducedMotion: boolean;
	onDone: () => void;
}

/** A line by hand in the corner: there is something new in the notebook. */
const FoundNotice: React.FC<Props> = ({ reducedMotion, onDone }) => {
	const { t } = useTranslation();
	const [tick, setTick] = useState(0);

	useEffect(() => {
		if (reducedMotion) return;
		const timer = setInterval(() => setTick((tick) => tick + 1), FRAME_MS);
		return () => clearInterval(timer);
	}, [reducedMotion]);

	return (
		// What was found is already announced by the telescope
		<div className="found-notice" aria-hidden="true" onAnimationEnd={(event) => event.animationName === "found-leave" && onDone()}>
			<Quill frame={!reducedMotion && tick < WRITING ? tick % FRAMES : FRAMES - 1} />
			<p>{t("house.telescope.discovered")}</p>
		</div>
	);
};

export default FoundNotice;
