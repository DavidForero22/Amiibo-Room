import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

/** Where each browser keeps the setting. Pages cannot link to these addresses. */
const settingsAddress = () => {
	const { userAgent } = navigator;
	if (/Mobi|Android/.test(userAgent)) return null;
	if (/Firefox\//.test(userAgent)) return "about:preferences#general";
	if (!/Chrome\//.test(userAgent)) return null;
	const name = "brave" in navigator ? "brave" : /Edg\//.test(userAgent) ? "edge" : /OPR\//.test(userAgent) ? "opera" : "chrome";
	return `${name}://settings/system`;
};

/** Why the house is slow without the graphics card, and how to turn it on. */
const GraphicsHelp: React.FC<{ onClose: () => void }> = ({ onClose }) => {
	const { t } = useTranslation();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const [isCopied, setIsCopied] = useState(false);
	const address = settingsAddress();

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
	}, []);

	const copy = async (address: string) => {
		try {
			await navigator.clipboard.writeText(address);
			setIsCopied(true);
		} catch {
			/* not allowed: it can still be selected by hand */
		}
	};

	return (
		<dialog
			ref={dialog}
			className="house-dialog house-graphics"
			aria-labelledby={titleId}
			onClose={onClose}
			onClick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
		>
			<div>
				<h2 id={titleId}>{t("house.graphics.title")}</h2>
				<p>{t("house.graphics.why")}</p>
				<ol>
					<li>
						{t(address ? "house.graphics.open" : "house.graphics.openSettings")}
						{address && <code>{address}</code>}
					</li>
					<li>{t(address?.startsWith("about:") ? "house.graphics.turnOnFirefox" : "house.graphics.turnOn")}</li>
					<li>{t("house.graphics.restart")}</li>
				</ol>
				<p>{t("house.graphics.still")}</p>
				<div className="house-dialog-actions">
					<button type="button" aria-keyshortcuts="Escape" onClick={() => dialog.current?.close()}>
						{t("house.graphics.close")}
						<kbd aria-hidden="true">Esc</kbd>
					</button>
					{address && (
						<button type="button" className="house-go" onClick={() => void copy(address)}>
							<span role="status">{t(isCopied ? "house.graphics.copied" : "house.graphics.copy")}</span>
						</button>
					)}
				</div>
			</div>
		</dialog>
	);
};

export default GraphicsHelp;
