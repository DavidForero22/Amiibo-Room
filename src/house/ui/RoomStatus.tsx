import { useTranslation } from "react-i18next";
import type { TapHeld } from "../engine/HouseEngine";

interface Props {
	/** What has just happened. */
	notice: string | null;
	/** Picked up with a tap: the next one says where it goes. */
	tapHeld: TapHeld | null;
	movesByTap: boolean;
	/** The van is on its way. */
	isArriving: boolean;
	/** There are no more figures to get. */
	isComplete: boolean;
	/** The first figure of all waits at the door. */
	isFirstWaiting: boolean;
	/** There are no figures, nor a parcel yet. */
	isHouseEmpty: boolean;
	/** Nobody lives in this room. */
	isEmpty: boolean;
	/** Nobody has touched a figure yet. */
	needsTip: boolean;
}

/** What there is to know now, under the name of the room. */
const RoomStatus: React.FC<Props> = ({ notice, tapHeld, movesByTap, isArriving, isComplete, isFirstWaiting, isHouseEmpty, isEmpty, needsTip }) => {
	const { t } = useTranslation();
	if (tapHeld) {
		const { figure } = tapHeld;
		return <p className="house-hint">{figure ? t("house.ui.tapSpot", { name: figure.name }) : t("house.ui.tapSpotThing")}</p>;
	}
	return (
		<>
			{notice && <p className="house-hint">{notice}</p>}
			{!notice && isArriving && <p className="house-hint">{t("house.say.vanComing")}</p>}
			{!notice && isFirstWaiting && <p className="house-hint">{t("house.ui.empty")}</p>}
			{!notice && isHouseEmpty && <p className="house-hint">{t("house.ui.emptyHouse")}</p>}
			{!notice && isEmpty && <p className="house-hint">{t("house.ui.emptyRoom")}</p>}
			{!notice && needsTip && (
				<p className="house-hint">
					{t(movesByTap ? "house.ui.tipTap" : "house.ui.tip")}
					{!movesByTap && <span className="house-tall"> {t("house.ui.tipSlide")}</span>}
				</p>
			)}
			{!notice && !needsTip && !isEmpty && isComplete && <p className="house-hint">{t("house.gift.complete")}</p>}
		</>
	);
};

export default RoomStatus;
