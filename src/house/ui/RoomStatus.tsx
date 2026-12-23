import { useTranslation } from "react-i18next";

interface Props {
	/** What has just happened. */
	notice: string | null;
	/** The van is on its way. */
	isArriving: boolean;
	/** There are no more figures to get. */
	isComplete: boolean;
	/** The first figure of all waits at the door. */
	isFirstWaiting: boolean;
	/** Nobody lives in this room. */
	isEmpty: boolean;
	/** Nobody has touched a figure yet. */
	needsTip: boolean;
}

/** What there is to know now, under the name of the room. */
const RoomStatus: React.FC<Props> = ({ notice, isArriving, isComplete, isFirstWaiting, isEmpty, needsTip }) => {
	const { t } = useTranslation();
	return (
		<>
			{notice && <p className="house-hint">{notice}</p>}
			{!notice && isArriving && <p className="house-hint">{t("house.say.vanComing")}</p>}
			{!notice && isFirstWaiting && <p className="house-hint">{t("house.ui.empty")}</p>}
			{!notice && isEmpty && <p className="house-hint">{t("house.ui.emptyRoom")}</p>}
			{!notice && needsTip && (
				<p className="house-hint">
					{t("house.ui.tip")} <span className="house-tall">{t("house.ui.tipSlide")}</span>
				</p>
			)}
			{!notice && !needsTip && !isEmpty && isComplete && <p className="house-hint">{t("house.gift.complete")}</p>}
		</>
	);
};

export default RoomStatus;
