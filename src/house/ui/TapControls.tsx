import { useTranslation } from "react-i18next";
import { IoAdd, IoArchiveOutline, IoArrowUndoOutline, IoChevronBack, IoChevronForward, IoPaperPlaneOutline, IoRemove } from "react-icons/io5";
import type { Figure } from "../engine/figures/figure";
import type { HouseEngine, TapHeld } from "../engine/HouseEngine";
import { useShortcuts } from "./useShortcuts";

interface Props {
	engine: HouseEngine;
	/** What was picked up with a tap and waits for its place. */
	held: TapHeld | null;
	onKeep: (figure: Figure) => void;
}

const ZOOM_STEP = 1.3;

/** What is done by dragging or pinching, with buttons, for those who move things by tapping. */
const TapControls: React.FC<Props> = ({ engine, held, onKeep }) => {
	const { t } = useTranslation();
	const figure = held?.figure;
	useShortcuts({ escape: () => engine.putBack() }, held !== null);

	return (
		<div className="house-tap" role="group" aria-label={t("house.ui.tapButtons")}>
			<button type="button" aria-label={t("house.ui.lookLeft")} title={t("house.ui.lookLeft")} onClick={() => engine.look(-1)}>
				<IoChevronBack aria-hidden="true" />
			</button>
			<button type="button" aria-label={t("house.ui.lookRight")} title={t("house.ui.lookRight")} onClick={() => engine.look(1)}>
				<IoChevronForward aria-hidden="true" />
			</button>
			{held ? (
				<>
					{figure && (
						<button type="button" aria-label={t("house.drawer.keep")} title={t("house.drawer.keep")} onClick={() => onKeep(figure)}>
							<IoArchiveOutline aria-hidden="true" />
						</button>
					)}
					<button type="button" aria-label={t("house.ui.throw")} title={t("house.ui.throw")} onClick={() => engine.throwHeld()}>
						<IoPaperPlaneOutline aria-hidden="true" />
					</button>
					<button type="button" aria-label={t("house.ui.putBack")} title={t("house.ui.putBack")} onClick={() => engine.putBack()}>
						<IoArrowUndoOutline aria-hidden="true" />
					</button>
				</>
			) : (
				<>
					<button type="button" aria-label={t("house.ui.closer")} title={t("house.ui.closer")} onClick={() => engine.zoom(1 / ZOOM_STEP)}>
						<IoAdd aria-hidden="true" />
					</button>
					<button type="button" aria-label={t("house.ui.farther")} title={t("house.ui.farther")} onClick={() => engine.zoom(ZOOM_STEP)}>
						<IoRemove aria-hidden="true" />
					</button>
				</>
			)}
		</div>
	);
};

export default TapControls;
