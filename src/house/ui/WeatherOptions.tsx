import { useState } from "react";
import { useTranslation } from "react-i18next";
import LetterKey from "./LetterKey";
import { useShortcuts } from "./useShortcuts";
import { useKeyName } from "./useSingleKeys";
import type { SkyControls } from "./useSky";

interface Props {
	controls: SkyControls;
	/** Says first what the location is for. */
	onAsk: () => void;
	/** The person has just answered: the keyboard goes on from here. */
	isBack: boolean;
}

/** Whether the sky of the house is the one where the person is. */
const WeatherOptions: React.FC<Props> = ({ controls, onAsk, isBack }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	const { sky, status, canLocate, turnOff } = controls;
	const [isStopped, setIsStopped] = useState(false);
	const isOn = status === "on";
	const press = () => {
		if (status === "loading") return;
		if (!isOn) return onAsk();
		turnOff();
		setIsStopped(true);
	};
	useShortcuts({ u: press }, canLocate);
	if (!canLocate) return null;

	const state = {
		on: t(`house.weather.now.${sky.weather}`),
		off: t(isStopped ? "house.weather.stopped" : "house.weather.off"),
		loading: t("house.weather.loading"),
		denied: t("house.weather.denied"),
		failed: t("house.weather.failed"),
	};

	return (
		<section>
			<h3>{t("house.weather.title")}</h3>
			<p role="status" data-quiet={status === "off" || undefined}>{state[status]}</p>
			<div className="house-dialog-actions">
				<button type="button" autoFocus={isBack} aria-keyshortcuts={keyName("U")} aria-disabled={status === "loading"} onClick={press}>
					{t(isOn ? "house.weather.stop" : "house.weather.use")}
					<LetterKey>U</LetterKey>
				</button>
			</div>
			{/* The service asks for this link where its data is used */}
			<p className="house-options-credit">
				<a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
					{t("house.weather.credit")}
				</a>
			</p>
		</section>
	);
};

interface AskProps {
	titleId: string;
	onCancel: () => void;
	onConfirm: () => void;
}

/** What is sent, to whom and what is kept, before the browser asks. */
export const WeatherQuestion: React.FC<AskProps> = ({ titleId, onCancel, onConfirm }) => {
	const { t } = useTranslation();
	return (
		<div role="alert">
			<h2 id={titleId}>{t("house.weather.ask.title")}</h2>
			<p>{t("house.weather.ask.body")}</p>
			<ul>
				<li>{t("house.weather.ask.sent")}</li>
				<li>{t("house.weather.ask.kept")}</li>
				<li>{t("house.weather.ask.free")}</li>
			</ul>
			<div className="house-dialog-actions">
				<button type="button" autoFocus aria-keyshortcuts="Escape" onClick={onCancel}>
					{t("house.weather.ask.no")}
					<kbd aria-hidden="true">Esc</kbd>
				</button>
				<button type="button" className="house-go" onClick={onConfirm}>
					<span>{t("house.weather.ask.yes")}</span>
				</button>
			</div>
		</div>
	);
};

export default WeatherOptions;
