import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { ACHIEVEMENT_IDS, ACHIEVEMENTS, achievementsOf, PLACES, type Place } from "../achievements/catalogue";
import { isSecret } from "../planQueries";
import type { BuiltRoomId } from "../rooms";
import type { Won } from "../state/achievements";
import AchievementIcon from "./AchievementIcon";

interface Props {
	won: Won;
	visited: readonly BuiltRoomId[];
	onClose: () => void;
}

/** All the achievements by place. Of those still to be won, only the place is known. */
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
	const countWon = (ids: typeof ACHIEVEMENT_IDS) => ids.filter((id) => won[id]).length;
	const total = countWon(ACHIEVEMENT_IDS);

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
				{PLACES.map((place) => {
					const ids = achievementsOf(place);
					const missing = ids.length - countWon(ids);
					return (
						<section key={place}>
							<h3>
								{nameOf(place)}{" "}
								<small>{t("house.achievements.progress", { won: ids.length - missing, total: ids.length })}</small>
							</h3>
							<ul>
								{ids.map((id) => {
									const date = won[id];
									if (!date) return null;
									const { rarity } = ACHIEVEMENTS[id];
									return (
										<li key={id}>
											<AchievementIcon place={place} rarity={rarity} />
											<p>
												<strong>{t(`house.achievements.list.${id}.name`)}</strong>
												<span>{t(`house.achievements.list.${id}.how`)}</span>
												<small>{t(`house.achievements.rarity.${rarity}`)} · {day.format(new Date(date))}</small>
											</p>
										</li>
									);
								})}
								{missing > 0 && (
									<li className="house-achievements-missing">
										<AchievementIcon place={place} />
										<p>{t("house.achievements.missing", { count: missing })}</p>
									</li>
								)}
							</ul>
						</section>
					);
				})}
			</div>
		</dialog>
	);
};

export default Achievements;
