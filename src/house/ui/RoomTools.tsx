import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IoGridOutline, IoPulseOutline, IoTrophyOutline, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import type { HouseEngine } from "../engine/HouseEngine";

interface Props {
	engine: HouseEngine;
	/** Outdoors there is nobody to tidy. */
	hasFigures: boolean;
	onAchievements: () => void;
}

/** What can be done to the whole room at once, and the achievements. */
const RoomTools: React.FC<Props> = ({ engine, hasFigures, onAchievements }) => {
	const { t } = useTranslation();
	const [isMuted, setIsMuted] = useState(false);

	const toggleSound = () => {
		engine.setMuted(!isMuted);
		setIsMuted(!isMuted);
	};

	return (
		<div className="house-tools">
			{hasFigures && (
				<button type="button" onClick={() => engine.tidy()}>
					<IoGridOutline aria-hidden="true" />
					<span>{t("house.ui.tidy")}</span>
				</button>
			)}
			<button type="button" onClick={() => engine.shake()}>
				<IoPulseOutline aria-hidden="true" />
				<span>{t("house.ui.shake")}</span>
			</button>
			<button type="button" aria-pressed={!isMuted} onClick={toggleSound}>
				{isMuted ? <IoVolumeMuteOutline aria-hidden="true" /> : <IoVolumeHighOutline aria-hidden="true" />}
				<span>{t("house.ui.sound")}</span>
			</button>
			<button type="button" aria-haspopup="dialog" onClick={onAchievements}>
				<IoTrophyOutline aria-hidden="true" />
				<span>{t("house.achievements.title")}</span>
			</button>
		</div>
	);
};

export default RoomTools;
