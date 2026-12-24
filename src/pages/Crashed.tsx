import { Component, useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { uncover } from "../intro";
import { createBackup, download } from "../logic/backup";
import { readCollection } from "../logic/collection";
import { eraseEverything } from "../storage";
import "../styles/house.css";

/** Instead of a black page, if the application breaks while it is drawn. React has already told the console why. */
class CrashScreen extends Component<{ children: ReactNode }, { hasCrashed: boolean }> {
	state = { hasCrashed: false };

	static getDerivedStateFromError = () => ({ hasCrashed: true });

	render() {
		return this.state.hasCrashed ? <Crashed /> : this.props.children;
	}
}

const Crashed = () => {
	const { t } = useTranslation();
	const [figures] = useState(readCollection);
	const [isErasing, setIsErasing] = useState(false);

	useEffect(() => uncover(), []);

	return (
		<main className="house">
			<div className="house-cover">
				<div role="alert" key={String(isErasing)}>
					<h1>{t(isErasing ? "house.options.erase.title" : "house.ui.crashed.title")}</h1>
					<p>{t(isErasing ? "house.options.erase.body" : "house.ui.crashed.body")}</p>
				</div>
				<button type="button" className="house-go" onClick={() => (isErasing ? setIsErasing(false) : window.location.reload())}>
					<span>{t(isErasing ? "house.options.erase.no" : "house.ui.crashed.reload")}</span>
				</button>
				{figures.length > 0 && (
					<button type="button" className="house-cover-options" onClick={() => download("collection", createBackup(figures))}>
						{t("house.ui.crashed.export")}
					</button>
				)}
				<button type="button" className="house-cover-options" onClick={() => (isErasing ? eraseEverything() : setIsErasing(true))}>
					{t(isErasing ? "house.options.erase.yes" : "house.options.erase.open")}
				</button>
			</div>
		</main>
	);
};

export default CrashScreen;
