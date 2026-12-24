import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { IoPlaySkipForward } from "react-icons/io5";

interface Props {
	/** Escape skips too, unless it is already taken: while the tape is peeled it leaves the parcel shut. */
	hasKey: boolean;
	onSkip: () => void;
}

/** Goes straight to the end of a scene of the parcel. */
const SkipButton: React.FC<Props> = ({ hasKey, onSkip }) => {
	const { t } = useTranslation();

	useEffect(() => {
		if (!hasKey) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !event.repeat) onSkip();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [hasKey, onSkip]);

	return (
		<button type="button" className="house-skip" aria-label={t("house.ui.skipScene")} onClick={onSkip}>
			<IoPlaySkipForward aria-hidden="true" />
			{t("house.ui.skip")}
			{hasKey && <kbd aria-hidden="true">Esc</kbd>}
		</button>
	);
};

export default SkipButton;
