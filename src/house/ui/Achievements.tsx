import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { ACHIEVEMENT_IDS, ACHIEVEMENTS, placeOf, type Place } from "../achievements/catalogue";
import { isSecret } from "../planQueries";
import type { BuiltRoomId } from "../rooms";
import type { Won } from "../state/achievements";
import AchievementIcon from "./AchievementIcon";

interface Props {
	won: Won;
	visited: readonly BuiltRoomId[];
	onClose: () => void;
}

/** All the achievements, the latest won first. Of those still to be won, only the place is known. */
const Achievements: React.FC<Props> = ({ won, visited, onClose }) => {
	const { t, i18n } = useTranslation();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const day = new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: "medium" });

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

	const nameOf = (place: Place) => {
		if (place === "house") return t("house.achievements.anywhere");
		return isSecret(place) && !visited.includes(place) ? "???" : t(`house.${place}.title`);
	};
	// Those still to be won have no date and stay in the order of the catalogue
	const ids = [...ACHIEVEMENT_IDS].sort((a, b) => (won[b] ?? "").localeCompare(won[a] ?? ""));
	const total = ids.filter((id) => won[id]).length;

	return (
		<dialog
			ref={dialog}
			className="house-dialog house-achievements"
			aria-labelledby={titleId}
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
		>
			<div>
				<header>
					<h2 id={titleId}>{t("house.achievements.title")}</h2>
					<button type="button" aria-label={t("house.achievements.close")} onClick={() => dialog.current?.close()}>
						<IoClose aria-hidden="true" />
					</button>
					<p>{t("house.achievements.progress", { won: total, total: ACHIEVEMENT_IDS.length })}</p>
					<progress value={total} max={ACHIEVEMENT_IDS.length} aria-labelledby={titleId} />
				</header>
				<ul>
					{ids.map((id) => {
						const date = won[id];
						const place = placeOf(id);
						const { rarity } = ACHIEVEMENTS[id];
						if (!date) return (
							<li key={id} data-locked>
								<AchievementIcon place={place} />
								<p>
									<strong><span aria-hidden="true">???</span><span className="visually-hidden">{t("house.achievements.locked")}</span></strong>
									<small>{nameOf(place)}</small>
								</p>
							</li>
						);
						return (
							<li key={id}>
								<AchievementIcon place={place} rarity={rarity} />
								<p>
									<strong>{t(`house.achievements.list.${id}.name`)}</strong>
									<span>{t(`house.achievements.list.${id}.how`)}</span>
									<small>{t(`house.achievements.rarity.${rarity}`)} · {nameOf(place)} · {day.format(new Date(date))}</small>
								</p>
							</li>
						);
					})}
				</ul>
			</div>
		</dialog>
	);
};

export default Achievements;
