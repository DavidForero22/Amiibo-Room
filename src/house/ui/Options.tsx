import { useEffect, useId, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { useAmiibo, type Amiibo } from "../../context/AmiiboContext";
import { useMotion } from "../../context/MotionContext";
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from "../../i18n";
import { graphics } from "../engine/graphics";
import type { WrittenMoves } from "./useWrittenMoves";
import "../../styles/house-options.css";

interface Props {
	onClose: () => void;
	/** Asks for help with the graphics card. */
	onGraphics: () => void;
	writtenMoves: WrittenMoves;
}

/** Language, animations, the saved collection and the credits. */
const Options: React.FC<Props> = ({ onClose, onGraphics, writtenMoves }) => {
	const { t } = useTranslation();
	const { userAmiibos, replaceCollection } = useAmiibo();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	/** What would take the place of the collection: nothing at all, to delete it. */
	const [incoming, setIncoming] = useState<Amiibo[] | null>(null);

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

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
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
		>
			{incoming ? (
				<Confirm titleId={titleId} incoming={incoming.length} onCancel={() => setIncoming(null)} onConfirm={() => replace(incoming)} />
			) : (
				<div>
					<header>
						<h2 id={titleId}>{t("house.options.title")}</h2>
						<button type="button" aria-label={t("house.options.close")} onClick={() => dialog.current?.close()}>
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
					<Collection onImport={(list) => (userAmiibos.length > 0 ? setIncoming(list) : replace(list))} onDelete={() => setIncoming([])} />
					<About />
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

const About: React.FC = () => {
	const { t } = useTranslation();
	const outside = { target: "_blank", rel: "noopener noreferrer" };

	return (
		<section className="house-options-about">
			<h3>{t("house.options.about")}</h3>
			<p>{t("house.options.license")}</p>
			<p>
				<Trans i18nKey="house.options.data" components={{ api: <a href="https://amiiboapi.org/" {...outside} /> }} />
			</p>
			<p>{t("house.options.disclaimer")}</p>
			<p>
				<a href="/THIRD_PARTY_NOTICES.txt" {...outside}>{t("house.options.notices")}</a>
				<a href="https://github.com/DavidForero22" {...outside}>GitHub</a>
				<a href="https://es.linkedin.com/in/david-fs" {...outside}>LinkedIn</a>
			</p>
		</section>
	);
};

export default Options;
