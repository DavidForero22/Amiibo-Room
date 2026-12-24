import { useEffect, useId, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import type { Screen } from "../engine/screen";
import PrivacyNotice from "./PrivacyNotice";
import "../../styles/house-about.css";

const OUTSIDE = { target: "_blank", rel: "noopener noreferrer" };

/** The sign of the street, read up close: who made this, with whose data and under which licence. */
const AboutSign: React.FC<{ screen: Screen }> = ({ screen }) => {
	const { t } = useTranslation();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const [isLeaving, setIsLeaving] = useState(false);
	const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
	const leave = () => setIsLeaving(true);

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

	return (
		<>
			<dialog
				ref={dialog}
				className="house-about"
				aria-labelledby={titleId}
				data-leaving={isLeaving || undefined}
				onCancel={(event) => {
					event.preventDefault();
					leave();
				}}
				onClose={screen.close}
				onClick={({ target, currentTarget }) => target === currentTarget && leave()}
				onAnimationEnd={() => isLeaving && screen.close()}
			>
				<div>
					<header>
						<h2 id={titleId}>{t("house.about.title")}</h2>
						<button type="button" aria-keyshortcuts="Escape" onClick={leave}>
							<span className="visually-hidden">{t("house.about.close")}</span>
							<kbd aria-hidden="true">Esc</kbd>
							<IoClose aria-hidden="true" />
						</button>
					</header>
					<p>{t("house.about.license")}</p>
					<p>
						<Trans i18nKey="house.about.data" components={{ api: <a href="https://amiiboapi.org/" {...OUTSIDE} /> }} />
					</p>
					<p>{t("house.about.disclaimer")}</p>
					<nav aria-label={t("house.about.links")}>
						<a href="/THIRD_PARTY_NOTICES.txt" {...OUTSIDE}>{t("house.about.notices")}</a>
						<button type="button" onClick={() => setIsPrivacyOpen(true)}>{t("house.privacy.title")}</button>
						<a href="https://github.com/DavidForero22" {...OUTSIDE}>GitHub</a>
						<a href="https://es.linkedin.com/in/david-fs" {...OUTSIDE}>LinkedIn</a>
					</nav>
				</div>
			</dialog>
			{isPrivacyOpen && <PrivacyNotice onClose={() => setIsPrivacyOpen(false)} />}
		</>
	);
};

export default AboutSign;
