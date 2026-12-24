import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { useMotion } from "../../context/MotionContext";
import { ACHIEVEMENTS } from "../achievements/catalogue";
import { edgeOf, RARITIES, SHEET_URL, sheetPosition, STAMP } from "../achievements/stamps/stamp";
import { useStrip, type Strip, type StripOptions } from "./achievementStrip/useStrip";

/** Longer than it is ever seen: its end is out of the screen. */
const LABEL = { width: 520, height: STAMP.height };
const LABEL_EDGE = edgeOf(LABEL.width, LABEL.height);

const RAYS = Array.from({ length: 14 }, (_, i) => {
	const tip = (side: number) => {
		const angle = (i / 14) * Math.PI * 2 + side * 0.115;
		return `${96 * Math.cos(angle)} ${96 * Math.sin(angle)}`;
	};
	return `M0 0 ${tip(-1)}L${tip(1)}Z`;
}).join("");

/** Behind the best of the new stamps, if it is gold or platinum. */
const Rays: React.FC<Pick<Strip, "shown" | "batch">> = ({ shown, batch }) => {
	const best = batch.reduce((best, id) => (starsOf(id) > starsOf(best) ? id : best));
	if (starsOf(best) < 3) return null;
	return (
		<div className="house-won-rays" style={{ "--at": shown.indexOf(best) } as React.CSSProperties}>
			<svg viewBox="-100 -100 200 200" aria-hidden="true">
				<path d={RAYS} fill={RARITIES[ACHIEVEMENTS[best].rarity].frame} />
			</svg>
		</div>
	);
};

const starsOf = (id: Strip["batch"][number]) => RARITIES[ACHIEVEMENTS[id].rarity].stars;

interface Props extends StripOptions {
	/** To the window with all of them. */
	onOpen: () => void;
}

/** Says what has just been won, on a strip of stamps that comes from the right. */
const AchievementNotice: React.FC<Props> = ({ onOpen, ...options }) => {
	const { t } = useTranslation();
	const { reduceMotion } = useMotion();
	const box = useRef<HTMLDivElement>(null);
	const layer = useRef<HTMLDivElement>(null);
	const { strip, dismiss } = useStrip(options, box, layer);

	const nameOf = (id: Strip["batch"][number]) => t(`house.achievements.list.${id}.name`);
	const describe = ({ batch, total }: Strip) => {
		const isFirst = total === batch.length;
		const soFar = t("house.achievements.notice.soFar", { total });
		if (batch.length === 1) {
			return {
				lead: isFirst ? t("house.achievements.won") : soFar,
				title: nameOf(batch[0]),
				text: t(`house.achievements.list.${batch[0]}.how`),
			};
		}
		return {
			lead: isFirst ? t("house.achievements.notice.together") : soFar,
			title: t(`house.achievements.notice.${isFirst ? "many" : "more"}`, { n: batch.length }),
			text: batch.map(nameOf).join(", "),
		};
	};
	const words = strip && describe(strip);

	return (
		<>
			<p className="visually-hidden" role="status">
				{words && `${words.lead}: ${words.title}. ${words.text}`}
			</p>
			{strip && words && (
				<div key={strip.key} ref={box} className="house-won" data-stamps={strip.shown.length}>
					{!reduceMotion && <Rays key={strip.total} shown={strip.shown} batch={strip.batch} />}
					{strip.shown.map((id) => (
						<span key={id} className="house-won-stamp" style={{ backgroundImage: `url("${SHEET_URL}")`, ...sheetPosition(id) }} />
					))}
					<div className="house-won-label">
						<svg viewBox={`0 0 ${LABEL.width} ${LABEL.height}`} preserveAspectRatio="xMinYMid slice" aria-hidden="true">
							<path d={LABEL_EDGE} />
						</svg>
						<p>
							<span>{words.lead}</span>
							<strong>{words.title}</strong>
							<span>{words.text}</span>
						</p>
					</div>
					<button
						type="button"
						className="house-won-open"
						aria-label={t("house.achievements.notice.open")}
						onClick={() => {
							dismiss();
							onOpen();
						}}
					/>
					<button type="button" className="house-won-close" aria-label={t("house.achievements.close")} onClick={dismiss}>
						<IoClose aria-hidden="true" />
					</button>
				</div>
			)}
			{/* The stamps on their way to the button, and what comes out of it */}
			<div ref={layer} className="house-won-flights" aria-hidden="true" />
		</>
	);
};

export default AchievementNotice;
