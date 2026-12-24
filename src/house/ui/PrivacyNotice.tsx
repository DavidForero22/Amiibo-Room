import { useEffect, useId, useRef } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import "../../styles/house-options.css";

const outside = (href: string) => <a href={href} target="_blank" rel="noopener noreferrer" />;

const GITHUB = outside("https://github.com/DavidForero22");
const LINKEDIN = outside("https://es.linkedin.com/in/david-fs");
const AGENCY = outside("https://www.aepd.es/");

const KEPT = ["game", "choices", "copies"] as const;
/** Every server the page calls, with what it says about privacy if it says anything. */
const OTHERS = {
	vercel: outside("https://vercel.com/legal/privacy-policy"),
	api: outside("https://amiiboapi.org/"),
	github: outside("https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"),
	weather: outside("https://open-meteo.com/en/terms"),
} as const;

/** What is saved, who else takes part and whom to ask. Keep it up to date with src/storageKeys.ts and the servers called. */
const PrivacyNotice: React.FC<{ onClose: () => void }> = ({ onClose }) => {
	const { t } = useTranslation();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

	return (
		<dialog
			ref={dialog}
			className="house-dialog house-privacy"
			aria-labelledby={titleId}
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
		>
			<div>
				<header>
					<h2 id={titleId}>{t("house.privacy.title")}</h2>
					<button type="button" aria-keyshortcuts="Escape" onClick={() => dialog.current?.close()}>
						<span className="visually-hidden">{t("house.privacy.close")}</span>
						<kbd aria-hidden="true">Esc</kbd>
						<IoClose aria-hidden="true" />
					</button>
				</header>
				<p>{t("house.privacy.intro")}</p>
				<section>
					<h3>{t("house.privacy.who.title")}</h3>
					<p>
						<Trans i18nKey="house.privacy.who.body" components={{ github: GITHUB, linkedin: LINKEDIN }} />
					</p>
				</section>
				<section>
					<h3>{t("house.privacy.kept.title")}</h3>
					<ul>
						{KEPT.map((what) => <li key={what}>{t(`house.privacy.kept.${what}`)}</li>)}
					</ul>
					<p>{t("house.privacy.kept.until")}</p>
				</section>
				<section>
					<h3>{t("house.privacy.others.title")}</h3>
					<p>{t("house.privacy.others.body")}</p>
					<ul>
						{(Object.keys(OTHERS) as (keyof typeof OTHERS)[]).map((who) => (
							<li key={who}>
								<Trans i18nKey={`house.privacy.others.${who}`} components={{ a: OTHERS[who] }} />
							</li>
						))}
					</ul>
				</section>
				<section>
					<h3>{t("house.privacy.rights.title")}</h3>
					<p>
						<Trans i18nKey="house.privacy.rights.body" components={{ a: AGENCY }} />
					</p>
				</section>
				<p>{t("house.privacy.updated")}</p>
			</div>
		</dialog>
	);
};

export default PrivacyNotice;
