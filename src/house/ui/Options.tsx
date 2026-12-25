import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { useAmiibo } from "../../context/useAmiibo";
import { useMotion } from "../../context/useMotion";
import { chooseLanguage, LANGUAGE_NAMES } from "../../i18n";
import { SUPPORTED_LANGUAGES } from "../../i18n/languages";
import { download, readBackup, type Backup } from "../../logic/backup";
import { readDamaged } from "../../logic/collection";
import { noteChange } from "../../logic/lastChange";
import { eraseEverything, isSaving } from "../../storage";
import { graphics } from "../engine/graphics";
import { QUALITY_CHOICES, type QualityControls } from "./useQuality";
import { AchievementLog } from "../state/achievements";
import { toggleSingleKeys } from "../state/singleKeys";
import LetterKey from "./LetterKey";
import type { FestivityControls } from "./useFestivities";
import type { KeyHints } from "./useKeyHints";
import { useShortcuts } from "./useShortcuts";
import { useKeyName, useSingleKeys } from "./useSingleKeys";
import type { SkyControls } from "./useSky";
import type { Switch } from "./useSwitch";
import type { WrittenMoves } from "./useWrittenMoves";
import WeatherOptions, { WeatherQuestion } from "./WeatherOptions";
import "../../styles/house-options.css";

interface Props {
	/** The button that opened it: it comes out of there, and goes back in. */
	opener: HTMLElement | null;
	onClose: () => void;
	/** Asks for help with the graphics card. */
	onGraphics: () => void;
	onPrivacy: () => void;
	writtenMoves: WrittenMoves;
	/** Figures are moved by tapping, without dragging. */
	tapMoves: Switch;
	keyHints: KeyHints;
	quality: QualityControls;
	weather: SkyControls;
	festivities: FestivityControls;
}

/** Language, accessibility, the quality of the 3D, the weather and the saved collection. Everything has its key. */
const Options: React.FC<Props> = ({ opener, onClose, onGraphics, onPrivacy, writtenMoves, tapMoves, keyHints, quality, weather, festivities }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	const { userAmiibos, replaceCollection } = useAmiibo();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	/** What would take the place of the collection: no figures, to delete it. */
	const [incoming, setIncoming] = useState<Backup | null>(null);
	const [weatherQuestion, setWeatherQuestion] = useState<"unasked" | "asking" | "answered">("unasked");
	const [isErasing, setIsErasing] = useState(false);
	const [isLeaving, setIsLeaving] = useState(false);
	/** What asked the question: the focus goes back there. */
	const asker = useRef<string>(undefined);
	const leave = () => setIsLeaving(true);
	const isAsking = incoming !== null || isErasing || weatherQuestion === "asking";
	/** One thing at a time: the question, and then the window. */
	const stepBack = () => {
		if (incoming) setIncoming(null);
		else if (isErasing) setIsErasing(false);
		else if (weatherQuestion === "asking") setWeatherQuestion("answered");
		else leave();
	};
	const hasGraphicsHelp = graphics() !== "hardware";
	// Left to the browser, the second Escape in a row would close the window at once
	useShortcuts({ escape: stepBack });
	useShortcuts({ g: onGraphics }, hasGraphicsHelp && !isAsking);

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

	// The focus goes to its last button, and on a small screen that hides the beginning
	useLayoutEffect(() => {
		if (isAsking) {
			// In braces: in some browsers it returns a promise, and React would take it for a cleanup
			dialog.current?.scrollTo(0, 0);
			return;
		}
		if (asker.current) dialog.current?.querySelector<HTMLElement>(`[data-asks="${asker.current}"]`)?.focus();
		asker.current = undefined;
	}, [isAsking]);

	const ask = (backup: Backup, from: string) => {
		asker.current = from;
		setIncoming(backup);
	};

	/** Nothing is lost without asking. */
	const receive = (backup: Backup) => {
		const hasMore = backup.house !== null && Object.keys(new AchievementLog().won).length > 0;
		if (userAmiibos.length > 0 || hasMore) ask(backup, "import");
		else replace(backup);
	};

	const replace = ({ figures, house }: Backup) => {
		replaceCollection(figures, house);
		// Without a place to save it, starting over would lose it
		if (!isSaving && figures.length > 0) {
			setIncoming(null);
			return leave();
		}
		noteChange(figures.length);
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
				stepBack();
			}}
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && leave()}
			onAnimationEnd={({ target, currentTarget, pseudoElement }) =>
				isLeaving && target === currentTarget && !pseudoElement && currentTarget.close()
			}
		>
			{incoming ? (
				<Confirm titleId={titleId} incoming={incoming} onCancel={() => setIncoming(null)} onConfirm={() => replace(incoming)} />
			) : isErasing ? (
				<EraseQuestion titleId={titleId} onCancel={() => setIsErasing(false)} />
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
						<button type="button" aria-keyshortcuts="Escape" onClick={leave}>
							<span className="visually-hidden">{t("house.options.close")}</span>
							<kbd aria-hidden="true">Esc</kbd>
							<IoClose aria-hidden="true" />
						</button>
					</header>
					{hasGraphicsHelp && (
						<section>
							<p>{t("house.graphics.title")}</p>
							<div className="house-dialog-actions">
								<button type="button" aria-keyshortcuts={keyName("G")} onClick={onGraphics}>
									{t("house.graphics.how")}
									<LetterKey>G</LetterKey>
								</button>
							</div>
						</section>
					)}
					<LanguageChoice />
					<Accessibility writtenMoves={writtenMoves} tapMoves={tapMoves} keyHints={keyHints} />
					<Quality {...quality} />
					<WeatherOptions controls={weather} isBack={weatherQuestion === "answered"} onAsk={() => setWeatherQuestion("asking")} />
					<Festivities {...festivities} />
					<Collection onImport={receive} onDelete={() => ask({ figures: [], house: null }, "delete")} />
					<Privacy onRead={onPrivacy} onErase={() => {
						asker.current = "erase";
						setIsErasing(true);
					}} />
				</div>
			)}
		</dialog>
	);
};

const LanguageChoice = () => {
	const { t, i18n } = useTranslation();
	const keyName = useKeyName();
	const chosen = SUPPORTED_LANGUAGES.findIndex((language) => language === i18n.resolvedLanguage);
	useShortcuts({ i: () => chooseLanguage(SUPPORTED_LANGUAGES[(chosen + 1) % SUPPORTED_LANGUAGES.length]) });

	return (
		<section>
			<fieldset>
				<legend>
					{t("house.options.language")}
					<LetterKey>I</LetterKey>
				</legend>
				{SUPPORTED_LANGUAGES.map((language) => (
					<label key={language} lang={language}>
						<input
							type="radio"
							name="language"
							aria-keyshortcuts={keyName("I")}
							checked={i18n.resolvedLanguage === language}
							onChange={() => chooseLanguage(language)}
						/>
						{LANGUAGE_NAMES[language]}
					</label>
				))}
			</fieldset>
		</section>
	);
};

/** What is done from the keyboard with the figures of the room, where there is no button to show it. */
const FIGURE_KEYS = ["choose", "pick", "shelf", "throw", "keep"] as const;

const Accessibility: React.FC<Pick<Props, "writtenMoves" | "tapMoves" | "keyHints">> = ({ writtenMoves, tapMoves, keyHints }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	const areLettersOn = useSingleKeys();
	const { reduceMotion, toggleMotion } = useMotion();
	useShortcuts({ t: keyHints.toggle, a: toggleMotion, v: writtenMoves.toggle, c: tapMoves.toggle });

	return (
		<section>
			<h3>{t("house.options.accessibility")}</h3>
			{keyHints.isAvailable && (
				<label>
					<input type="checkbox" aria-keyshortcuts={keyName("T")} checked={keyHints.isOn} onChange={keyHints.toggle} />
					{t("house.options.keys.show")}
					<LetterKey>T</LetterKey>
				</label>
			)}
			{keyHints.isOn && (
				<dl className="house-options-keys" aria-label={t("house.options.keys.figures")}>
					{FIGURE_KEYS.map((action) => (
						<div key={action}>
							<dt>
								{t(`house.options.keys.${action}.keys`).split(" ").map((key) => <kbd key={key}>{key.replace("_", " ")}</kbd>)}
							</dt>
							<dd>{t(`house.options.keys.${action}.does`)}</dd>
						</div>
					))}
				</dl>
			)}
			{/* No letter of its own: pressed by accident, there would be no way back from the keyboard */}
			<label>
				<input type="checkbox" aria-describedby="house-letters-help" checked={areLettersOn} onChange={toggleSingleKeys} />
				{t("house.options.singleKeys")}
			</label>
			<p id="house-letters-help" className="house-options-help">{t("house.options.singleKeysHelp")}</p>
			<label>
				<input
					type="checkbox"
					aria-describedby="house-tap-help"
					aria-keyshortcuts={keyName("C")}
					checked={tapMoves.isOn}
					onChange={tapMoves.toggle}
				/>
				{t("house.options.tapMoves")}
				<LetterKey>C</LetterKey>
			</label>
			<p id="house-tap-help" className="house-options-help">{t("house.options.tapMovesHelp")}</p>
			<label>
				<input type="checkbox" aria-keyshortcuts={keyName("A")} checked={reduceMotion} onChange={toggleMotion} />
				{t("house.options.reduceMotion")}
				<LetterKey>A</LetterKey>
			</label>
			<label>
				<input type="checkbox" aria-keyshortcuts={keyName("V")} checked={writtenMoves.isOn} onChange={writtenMoves.toggle} />
				{t("house.options.writtenMoves")}
				<LetterKey>V</LetterKey>
			</label>
		</section>
	);
};

const Quality: React.FC<QualityControls> = ({ choice, choose }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	useShortcuts(Object.fromEntries(QUALITY_CHOICES.map((level, i) => [String(i + 1), () => choose(level)])));
	return (
		<section>
			<fieldset aria-describedby="house-quality-help">
				<legend>{t("house.options.quality.title")}</legend>
				{QUALITY_CHOICES.map((level, i) => (
					<label key={level}>
						<input
							type="radio"
							name="quality"
							aria-keyshortcuts={keyName(String(i + 1))}
							checked={choice === level}
							onChange={() => choose(level)}
						/>
						{t(`house.options.quality.${level}`)}
						<LetterKey>{i + 1}</LetterKey>
					</label>
				))}
			</fieldset>
			<p id="house-quality-help">{t(choice === "auto" ? "house.options.quality.autoHelp" : "house.options.quality.fixedHelp")}</p>
		</section>
	);
};

const Festivities: React.FC<FestivityControls> = ({ isOn, toggle, today }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	useShortcuts({ f: toggle });
	const names = today && [...new Set([today.outside, today.inside])].map((festivity) => t(`house.options.festivities.names.${festivity}`));

	return (
		<section>
			<h3>{t("house.options.festivities.title")}</h3>
			<label>
				<input type="checkbox" aria-keyshortcuts={keyName("F")} aria-describedby="house-festivities-help" checked={isOn} onChange={toggle} />
				{t("house.options.festivities.decorate")}
				<LetterKey>F</LetterKey>
			</label>
			<p id="house-festivities-help">
				{names ? t("house.options.festivities.now", { name: names.join(" + ") }) : t("house.options.festivities.none")}
			</p>
		</section>
	);
};

interface CollectionProps {
	onImport: (backup: Backup) => void;
	onDelete: () => void;
}

const Collection: React.FC<CollectionProps> = ({ onImport, onDelete }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	const { userAmiibos, exportCollection } = useAmiibo();
	const [message, setMessage] = useState("");
	const file = useRef<HTMLInputElement>(null);
	const [damaged] = useState(readDamaged);
	const isEmpty = userAmiibos.length === 0;
	const save = () => {
		if (exportCollection()) setMessage(t("house.options.exported"));
	};
	const chooseFile = () => file.current?.click();
	useShortcuts({ m: chooseFile, ...(!isEmpty && { e: save, b: onDelete }) });

	const readFile = async ({ target }: React.ChangeEvent<HTMLInputElement>) => {
		const chosen = target.files?.[0];
		// So that choosing the same one again counts
		target.value = "";
		if (!chosen) return;
		const result = await readBackup(chosen);
		if (result.status === "ok") onImport(result.backup);
		else setMessage(t(`house.options.importError.${result.status}`));
	};

	return (
		<section>
			<h3>{t("house.options.collection")}</h3>
			<p>{isSaving ? t("house.options.saved", { count: userAmiibos.length }) : t("house.options.unsaved")}</p>
			<div className="house-dialog-actions">
				{!isEmpty && (
					<button type="button" aria-keyshortcuts={keyName("E")} onClick={save}>
						{t("house.options.export")}
						<LetterKey>E</LetterKey>
					</button>
				)}
				<button type="button" data-asks="import" aria-keyshortcuts={keyName("M")} onClick={chooseFile}>
					{t("house.options.import")}
					<LetterKey>M</LetterKey>
				</button>
				{!isEmpty && (
					<button type="button" data-asks="delete" aria-keyshortcuts={keyName("B")} onClick={onDelete}>
						{t("house.options.delete")}
						<LetterKey>B</LetterKey>
					</button>
				)}
			</div>
			{damaged !== null && (
				<>
					<p>{t("house.options.damaged.body")}</p>
					<div className="house-dialog-actions">
						<button type="button" onClick={() => download("damaged", damaged)}>
							{t("house.options.damaged.download")}
						</button>
					</div>
				</>
			)}
			<input ref={file} type="file" hidden accept=".json,application/json" onChange={(event) => void readFile(event)} />
			<p role="status">{message}</p>
		</section>
	);
};

interface PrivacyProps {
	onRead: () => void;
	onErase: () => void;
}

const Privacy: React.FC<PrivacyProps> = ({ onRead, onErase }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	useShortcuts({ d: onRead, x: onErase });

	return (
		<section>
			<h3>{t("house.privacy.title")}</h3>
			<p>{t("house.options.privacy")}</p>
			<div className="house-dialog-actions">
				<button type="button" aria-keyshortcuts={keyName("D")} onClick={onRead}>
					{t("house.options.readPrivacy")}
					<LetterKey>D</LetterKey>
				</button>
				<button type="button" data-asks="erase" aria-keyshortcuts={keyName("X")} onClick={onErase}>
					{t("house.options.erase.open")}
					<LetterKey>X</LetterKey>
				</button>
			</div>
		</section>
	);
};

/** Unlike deleting the collection, nothing at all is left. */
const EraseQuestion: React.FC<{ titleId: string; onCancel: () => void }> = ({ titleId, onCancel }) => {
	const { t } = useTranslation();
	return (
		<div role="alert">
			<h2 id={titleId}>{t("house.options.erase.title")}</h2>
			<p>{t("house.options.erase.body")}</p>
			<div className="house-dialog-actions">
				<button type="button" onClick={eraseEverything}>
					{t("house.options.erase.yes")}
				</button>
				<button type="button" className="house-go" autoFocus aria-keyshortcuts="Escape" onClick={onCancel}>
					<span>
						{t("house.options.erase.no")}
						<kbd aria-hidden="true">Esc</kbd>
					</span>
				</button>
			</div>
		</div>
	);
};

interface ConfirmProps {
	titleId: string;
	/** What would come in; without figures when deleting. */
	incoming: Backup;
	onCancel: () => void;
	onConfirm: () => void;
}

/** There is no way back from losing the collection, so it is asked first. */
const Confirm: React.FC<ConfirmProps> = ({ titleId, incoming, onCancel, onConfirm }) => {
	const { t } = useTranslation();
	const current = useAmiibo().userAmiibos.length;
	const isDeleting = incoming.figures.length === 0;

	return (
		<div role="alert">
			<h2 id={titleId}>{t(isDeleting ? "house.options.confirm.deleteTitle" : "house.options.confirm.replaceTitle")}</h2>
			<p>
				{isDeleting
					? t("house.options.confirm.deleteBody", { count: current })
					: t(incoming.house ? "house.options.confirm.replaceAllBody" : "house.options.confirm.replaceBody", { current, incoming: incoming.figures.length })}
			</p>
			<div className="house-dialog-actions">
				<button type="button" onClick={onConfirm}>
					{t(isDeleting ? "house.options.confirm.deleteYes" : "house.options.confirm.replaceYes")}
				</button>
				<button type="button" className="house-go" autoFocus aria-keyshortcuts="Escape" onClick={onCancel}>
					<span>
						{t("house.options.confirm.no")}
						<kbd aria-hidden="true">Esc</kbd>
					</span>
				</button>
			</div>
		</div>
	);
};

export default Options;
