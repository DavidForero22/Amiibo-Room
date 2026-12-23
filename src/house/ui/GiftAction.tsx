import { useTranslation } from "react-i18next";
import { IoNotificationsOutline } from "react-icons/io5";
import type { Gift } from "../../logic/useGift";
import { formatTime } from "../../logic/utils";
import { useNotifications } from "../../modules/useNotifications";

interface Props {
	gift: Gift;
	/** There is a parcel at the door. */
	isThere: boolean;
	/** The van is on its way. */
	isArriving: boolean;
	/** The person is in front of the door. */
	isAtDoor: boolean;
	onGo: () => void;
	onOpen: () => void;
}

/** The main action: get the parcel, open it or, until there is one, how long is left. */
const GiftAction: React.FC<Props> = ({ gift, isThere, isArriving, isAtDoor, onGo, onOpen }) => {
	const { t } = useTranslation();
	const { status, request } = useNotifications();
	const { error, isComplete, isDrawing, isLocked, remainingTime } = gift;

	if (isArriving) return <p className="house-hint">{t("house.say.vanComing")}</p>;

	if (isThere && !isAtDoor) {
		return (
			<button type="button" className="house-go" onClick={onGo}>
				<span>{t("house.ui.goToParcel")}</span>
			</button>
		);
	}

	if (isThere) {
		return (
			<>
				{error && (
					<p className="house-hint" role="alert">
						{t(`unlock.error.${error}.body`)}
					</p>
				)}
				<button type="button" className="house-go" aria-disabled={isDrawing} onClick={onOpen}>
					<span>{t(error ? "unlock.actions.retry" : "house.ui.openParcel")}</span>
				</button>
			</>
		);
	}

	if (isComplete || !isLocked) return <p className="house-hint">{t("unlock.complete.title")}</p>;

	return (
		<div className="house-wait">
			<p>
				{t("unlock.countdownLabel")} <span aria-hidden="true">{formatTime(remainingTime)}</span>
				<span className="visually-hidden">
					{t("unlock.countdownSr", { count: Math.ceil(remainingTime / 60_000) })}
				</span>
			</p>
			{status === "default" && (
				<button type="button" onClick={() => void request()} title={t("header.notifications.turnOn")}>
					<IoNotificationsOutline aria-hidden="true" />
					<span className="visually-hidden">{t("header.notifications.turnOn")}</span>
				</button>
			)}
		</div>
	);
};

export default GiftAction;
