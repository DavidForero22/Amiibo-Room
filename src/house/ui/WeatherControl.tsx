import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoLocationOutline } from "react-icons/io5";
import type { SkyControls } from "./useSky";

const SERVICE_URL = "https://open-meteo.com/";

/** Out in the street: to use the real weather, saying first what the location is for. */
const WeatherControl: React.FC<{ controls: SkyControls }> = ({ controls }) => {
	const { t } = useTranslation();
	const { sky, status, canLocate, turnOn, turnOff } = controls;
	const [isAsking, setIsAsking] = useState(false);
	if (!canLocate) return null;

	const isOn = status === "on";
	return (
		<div className="house-weather">
			<button type="button" aria-disabled={status === "loading"} onClick={() => status !== "loading" && setIsAsking(true)}>
				<IoLocationOutline aria-hidden="true" />
				<span role="status">
					{status === "loading" ? t("house.weather.loading") : isOn ? t(`house.weather.now.${sky.weather}`) : t("house.weather.use")}
				</span>
			</button>
			{/* The service asks for this link next to its data */}
			{isOn && <a href={SERVICE_URL} target="_blank" rel="noreferrer">{t("house.weather.credit")}</a>}
			{(status === "denied" || status === "failed") && <p role="alert">{t(`house.weather.${status}`)}</p>}
			{isAsking && (
				<WeatherDialog
					isOn={isOn}
					onClose={() => setIsAsking(false)}
					onConfirm={() => {
						setIsAsking(false);
						if (isOn) turnOff();
						else void turnOn();
					}}
				/>
			)}
		</div>
	);
};

interface DialogProps {
	isOn: boolean;
	onClose: () => void;
	onConfirm: () => void;
}

/** What is sent, to whom and what is kept, before the browser asks. Also the way to stop. */
const WeatherDialog: React.FC<DialogProps> = ({ isOn, onClose, onConfirm }) => {
	const { t } = useTranslation();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

	const text = isOn ? "stop" : "ask";
	return (
		<dialog
			ref={dialog}
			className="house-dialog"
			aria-labelledby={titleId}
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
		>
			<div>
				<h2 id={titleId}>{t(`house.weather.${text}.title`)}</h2>
				<p>{t(`house.weather.${text}.body`)}</p>
				{!isOn && (
					<ul>
						<li>{t("house.weather.ask.sent")}</li>
						<li>{t("house.weather.ask.kept")}</li>
						<li>{t("house.weather.ask.free")}</li>
					</ul>
				)}
				<div className="house-dialog-actions">
					<button type="button" onClick={() => dialog.current?.close()}>{t(`house.weather.${text}.no`)}</button>
					<button type="button" className="house-go" onClick={onConfirm}>
						<span>{t(`house.weather.${text}.yes`)}</span>
					</button>
				</div>
			</div>
		</dialog>
	);
};

export default WeatherControl;
