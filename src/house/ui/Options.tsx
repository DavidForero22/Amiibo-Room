import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { useAmiibo, type Amiibo } from "../../context/AmiiboContext";
import { useMotion } from "../../context/MotionContext";
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from "../../i18n";
import { graphics } from "../engine/graphics";
import { QUALITY_CHOICES, type QualityControls } from "./useQuality";
import type { SkyControls } from "./useSky";
import type { WrittenMoves } from "./useWrittenMoves";
import WeatherOptions, { WeatherQuestion } from "./WeatherOptions";
import "../../styles/house-options.css";

interface Props {
	/** The button that opened it: it comes out of there, and goes back in. */
	opener: HTMLElement | null;
	onClose: () => void;
	/** Asks for help with the graphics card. */
	onGraphics: () => void;
	writtenMoves: WrittenMoves;
	quality: QualityControls;
	weather: SkyControls;
}

/** Language, animations, the quality of the 3D, the weather and the saved collection. */
const Options: React.FC<Props> = ({ opener, onClose, onGraphics, writtenMoves, quality, weather }) => {
	const { t } = useTranslation();
	const { userAmiibos, replaceCollection } = useAmiibo();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	/** What would take the place of the collection: nothing at all, to delete it. */
	const [incoming, setIncoming] = useState<Amiibo[] | null>(null);
	const [weatherQuestion, setWeatherQuestion] = useState<"unasked" | "asking" | "answered">("unasked");
	const [isLeaving, setIsLeaving] = useState(false);
	const leave = () => setIsLeaving(true);

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

	useLayoutEffect(() => {
		const { current } = dialog;
		if (!current || !opener) return;
		const button = opener.getBoundingClientRect();
		// Its size in the page: the animation has already begun to change the other one
		const left = (window.innerWidth - current.offsetWidth) / 2;
		const top = (window.innerHeight - current.offsetHeight) / 2;
		current.style.transformOrigin = `${button.left + button.width / 2 - left}px ${button.top + button.height / 2 - top}px`;
	}, [opener]);

	const replace = (list: Amiibo[]) => {
		replaceCollection(list);
		// The house starts over: the room it was in may not be open any more
		window.location.reload();
	};

	return (
		<dialog
			ref={dialog}
			className="house-dialog house-options"
			aria-labelledby={titleId}
			data-leaving={isLeaving || undefined}
			onCancel={(event) => {
				event.preventDefault();
				leave();
			}}
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && leave()}
			onAnimationEnd={({ target, currentTarget, pseudoElement }) =>
				isLeaving && target === currentTarget && !pseudoElement && currentTarget.close()
			}
		>
			{incoming ? (
				<Confirm titleId={titleId} incoming={incoming.length} onCancel={() => setIncoming(null)} onConfirm={() => replace(incoming)} />
			) : weatherQuestion === "asking" ? (
				<WeatherQuestion
					titleId={titleId}
					onCancel={() => setWeatherQuestion("answered")}
					onConfirm={() => {
						setWeatherQuestion("answered");
						void weather.turnOn();
					}}
				/>
			) : (
				<div>
					<header>
						<h2 id={titleId}>{t("house.options.title")}</h2>
						<button type="button" aria-label={t("house.options.close")} onClick={leave}>
							<IoClose aria-hidden="true" />
						</button>
					</header>
					{graphics() !== "hardware" && (
						<section>
							<p>{t("house.graphics.title")}</p>
							<div className="house-dialog-actions">
								<button type="button" onClick={onGraphics}>
									{t("house.graphics.how")}
								</button>
							</div>
						</section>
					)}
					<Preferences writtenMoves={writtenMoves} />
					<Quality {...quality} />
					<WeatherOptions controls={weather} isBack={weatherQuestion === "answered"} onAsk={() => setWeatherQuestion("asking")} />
					<Collection onImport={(list) => (userAmiibos.length > 0 ? setIncoming(list) : replace(list))} onDelete={() => setIncoming([])} />
				</div>
			)}
		</dialog>
	);
};

const Preferences: React.FC<Pick<Props, "writtenMoves">> = ({ writtenMoves }) => {
	const { t, i18n } = useTranslation();
	const { reduceMotion, toggleMotion } = useMotion();

	return (
		<section>
			<fieldset>
				<legend>{t("house.options.language")}</legend>
				{SUPPORTED_LANGUAGES.map((language) => (
					<label key={language} lang={language}>
						<input
							type="radio"
							name="language"
							checked={i18n.resolvedLanguage === language}
							onChange={() => void i18n.changeLanguage(language)}
						/>
						{LANGUAGE_NAMES[language]}
					</label>
				))}
			</fieldset>
			<label>
				<input type="checkbox" checked={reduceMotion} onChange={toggleMotion} />
				{t("house.options.reduceMotion")}
			</label>
			<label>
				<input type="checkbox" checked={writtenMoves.isOn} onChange={writtenMoves.toggle} />
				{t("house.options.writtenMoves")}
			</label>
		</section>
	);
};

const Quality: React.FC<QualityControls> = ({ choice, choose }) => {
	const { t } = useTranslation();
	return (
		<section>
			<fieldset aria-describedby="house-quality-help">
				<legend>{t("house.options.quality.title")}</legend>
				{QUALITY_CHOICES.map((level) => (
					<label key={level}>
						<input type="radio" name="quality" checked={choice === level} onChange={() => choose(level)} />
						{t(`house.options.quality.${level}`)}
					</label>
				))}
			</fieldset>
			<p id="house-quality-help">{t(choice === "auto" ? "house.options.quality.autoHelp" : "house.options.quality.fixedHelp")}</p>
		</section>
	);
};

interface CollectionProps {
	onImport: (list: Amiibo[]) => void;
	onDelete: () => void;
}

const Collection: React.FC<CollectionProps> = ({ onImport, onDelete }) => {
	const { t } = useTranslation();
	const { userAmiibos, exportCollection, parseImportFile } = useAmiibo();
	const [message, setMessage] = useState("");
	const file = useRef<HTMLInputElement>(null);
	const isEmpty = userAmiibos.length === 0;

	const readFile = async ({ target }: React.ChangeEvent<HTMLInputElement>) => {
		const chosen = target.files?.[0];
		// So that choosing the same one again counts
		target.value = "";
		if (!chosen) return;
		const result = await parseImportFile(chosen);
		if (result.status === "ok") onImport(result.list);
		else setMessage(t(`house.options.importError.${result.status}`));
	};

	return (
		<section>
			<h3>{t("house.options.collection")}</h3>
			<p>{t("house.options.saved", { count: userAmiibos.length })}</p>
			<div className="house-dialog-actions">
				{!isEmpty && (
					<button type="button" onClick={() => exportCollection() && setMessage(t("house.options.exported"))}>
						{t("house.options.export")}
					</button>
				)}
				<button type="button" onClick={() => file.current?.click()}>
					{t("house.options.import")}
				</button>
				{!isEmpty && (
					<button type="button" onClick={onDelete}>
						{t("house.options.delete")}
					</button>
				)}
			</div>
			<input ref={file} type="file" hidden accept=".json,application/json" onChange={(event) => void readFile(event)} />
			<p role="status">{message}</p>
		</section>
	);
};

interface ConfirmProps {
	titleId: string;
	/** How many figures would come in; none when deleting. */
	incoming: number;
	onCancel: () => void;
	onConfirm: () => void;
}

/** There is no way back from losing the collection, so it is asked first. */
const Confirm: React.FC<ConfirmProps> = ({ titleId, incoming, onCancel, onConfirm }) => {
	const { t } = useTranslation();
	const current = useAmiibo().userAmiibos.length;
	const isDeleting = incoming === 0;

	return (
		<div role="alert">
			<h2 id={titleId}>{t(isDeleting ? "house.options.confirm.deleteTitle" : "house.options.confirm.replaceTitle")}</h2>
			<p>
				{isDeleting
					? t("house.options.confirm.deleteBody", { count: current })
					: t("house.options.confirm.replaceBody", { current, incoming })}
			</p>
			<div className="house-dialog-actions">
				<button type="button" onClick={onConfirm}>
					{t(isDeleting ? "house.options.confirm.deleteYes" : "house.options.confirm.replaceYes")}
				</button>
				<button type="button" className="house-go" autoFocus onClick={onCancel}>
					<span>{t("house.options.confirm.no")}</span>
				</button>
			</div>
		</div>
	);
};

export default Options;
