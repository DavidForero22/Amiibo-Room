import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ACHIEVEMENTS, placeOf, type AchievementId } from "../achievements/catalogue";
import AchievementIcon from "./AchievementIcon";

const SHOWN_MS = 5000;

interface Props {
	/** What has just been won, one at a time. */
	id?: AchievementId;
	onDone: () => void;
}

/** Says that an achievement has been won. */
const AchievementNotice: React.FC<Props> = ({ id, onDone }) => {
	const { t } = useTranslation();

	useEffect(() => {
		if (!id) return;
		const timer = setTimeout(onDone, SHOWN_MS);
		return () => clearTimeout(timer);
	}, [id, onDone]);

	return (
		<div className="house-won" role="status">
			{id && (
				<div key={id}>
					<AchievementIcon place={placeOf(id)} rarity={ACHIEVEMENTS[id].rarity} />
					<p>
						<span>{t("house.achievements.won")}</span>
						<strong>{t(`house.achievements.list.${id}.name`)}</strong>
						<span>{t(`house.achievements.list.${id}.how`)}</span>
					</p>
				</div>
			)}
		</div>
	);
};

export default AchievementNotice;
