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
	/** The figure that has just come out, while it is in another room. */
	newcomer: string | null;
	onGo: () => void;
	onOpen: () => void;
	/** Goes to the room of the new figure. */
	onVisit: () => void;
	/** Says something for a moment. */
	onSay: (text: string) => void;
}

/** The main action: get the parcel, open it or, until there is one, how long is left. */
const GiftAction: React.FC<Props> = ({ gift, isThere, isAtDoor, newcomer, onGo, onOpen, onVisit, onSay }) => {
	const { t } = useTranslation();
	const { status, request } = useNotifications();
	const { error, isComplete, isDrawing, isLocked, remainingTime } = gift;

	const askForNotice = async () => {
		const answer = await request();
		// Closing the question is not an answer: the button is still there
		if (answer === "granted" || answer === "denied") onSay(t(`house.gift.notice.${answer}`));
	};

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

	const visit = newcomer !== null && (
		<button type="button" className="house-go house-visit" onClick={onVisit}>
			<span>{t("house.ui.visit", { name: newcomer })}</span>
		</button>
	);
	if (isComplete || !isLocked) return visit;

	return (
		<>
			{visit}
			<div className="house-wait">
				<p>
					{t("house.gift.countdown")} <span aria-hidden="true">{formatTime(remainingTime)}</span>
					<span className="visually-hidden">
						{t("house.gift.countdownSr", { count: Math.ceil(remainingTime / 60_000) })}
					</span>
				</p>
				{status === "default" && (
					<button type="button" onClick={() => void askForNotice()} title={t("house.gift.notice.about")}>
						<IoNotificationsOutline aria-hidden="true" />
						{t("house.gift.notice.ask")}
					</button>
				)}
			</div>
		</>
	);
};

export default GiftAction;
