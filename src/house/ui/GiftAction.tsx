import { useTranslation } from "react-i18next";
import { IoNotificationsOutline } from "react-icons/io5";
import type { Gift } from "../../logic/useGift";
import { formatTime } from "../../logic/utils";
import { useNotifications } from "../../modules/useNotifications";
import ParcelButton from "./ParcelButton";

interface Props {
	gift: Gift;
	/** There is a parcel at the door. */
	isThere: boolean;
	/** The person is in front of the door. */
	isAtDoor: boolean;
	onGo: () => void;
	onOpen: () => void;
}

/** The main action: get the parcel, open it or, until there is one, how long is left. */
const GiftAction: React.FC<Props> = ({ gift, isThere, isAtDoor, onGo, onOpen }) => {
	const { t } = useTranslation();
	const { status, request } = useNotifications();
	const { error, isComplete, isDrawing, isLocked, remainingTime } = gift;

	if (isThere && !isAtDoor) {
		return <ParcelButton onClick={onGo}>{t("house.ui.goToParcel")}</ParcelButton>;
	}

	if (isThere) {
		return (
			<>
				{error && (
					<p className="house-hint" role="alert">
						{t(`house.gift.error.${error}`)}
					</p>
				)}
				<ParcelButton aria-disabled={isDrawing} onClick={onOpen}>
					{t(isDrawing ? "house.gift.drawing" : error ? "house.gift.retry" : "house.ui.openParcel")}
				</ParcelButton>
				<p className="visually-hidden" role="status">{isDrawing && t("house.gift.drawing")}</p>
			</>
		);
	}

	if (isComplete || !isLocked) return null;

	return (
		<div className="house-wait">
			<p>
				{t("house.gift.countdown")} <span aria-hidden="true">{formatTime(remainingTime)}</span>
				<span className="visually-hidden">
					{t("house.gift.countdownSr", { count: Math.ceil(remainingTime / 60_000) })}
				</span>
			</p>
			{status === "default" && (
				<button type="button" onClick={() => void request()} title={t("house.gift.notify")}>
					<IoNotificationsOutline aria-hidden="true" />
					<span className="visually-hidden">{t("house.gift.notify")}</span>
				</button>
			)}
		</div>
	);
};

export default GiftAction;
