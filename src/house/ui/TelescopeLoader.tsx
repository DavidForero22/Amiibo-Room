import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TelescopeProps } from "./Telescope";

/** Any sooner, the words would only flicker. */
const PATIENCE_MS = 1000;

/** Downloads the telescope the first time someone looks through it. Until then, the room stays in sight. */
const TelescopeLoader: React.FC<TelescopeProps> = (props) => {
	const [Telescope, setTelescope] = useState<React.FC<TelescopeProps> | null>(null);
	const { t } = useTranslation();
	const [isLate, setIsLate] = useState(false);
	const { close } = props.screen;

	useEffect(() => {
		let isWanted = true;
		const timer = setTimeout(() => setIsLate(true), PATIENCE_MS);
		import("./Telescope").then(
			(module) => isWanted && setTelescope(() => module.default),
			// No connection: back to the room, to try again
			() => isWanted && close(),
		);
		return () => {
			isWanted = false;
			clearTimeout(timer);
		};
	}, [close]);

	if (Telescope) return <Telescope {...props} />;
	return (
		<p className="house-loading" role="status">
			{isLate && <span className="house-hint">{t("house.telescope.loading")}</span>}
		</p>
	);
};

export default TelescopeLoader;
