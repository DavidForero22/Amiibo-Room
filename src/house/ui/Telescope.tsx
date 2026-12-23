import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoAdd, IoRemove } from "react-icons/io5";
import type { Achieve } from "../achievements/catalogue";
import type { Screen } from "../engine/screen";
import Notebook from "../notebook/Notebook";
import { readDiscoveries, saveDiscoveries } from "../state/discoveries";
import { BODIES } from "../telescope/bodies";
import { Eyepiece, type Focus } from "../telescope/Eyepiece";
import { SIGHTS, type SightId } from "../telescope/sights";
import type { Aim } from "../telescope/sphere";
import "../../styles/house-telescope.css";
import "../../styles/house-notebook.css";

export interface TelescopeProps {
	screen: Screen;
	reducedMotion: boolean;
	onAchieve: Achieve;
}

const FOUND_CHORD = [523, 659, 784];
const ZOOM_STEP = 1.5;

const formatAim = ({ turn, rise }: Aim) => `${Math.floor(turn / 15)} h, ${Math.round(rise)}°`;

/** Looking through the telescope: a sky to wander around, where what stays in the middle of the lens is discovered. */
const Telescope: React.FC<TelescopeProps> = ({ screen, reducedMotion, onAchieve }) => {
	const { t } = useTranslation();
	const [found, setFound] = useState(readDiscoveries);
	const [focus, setFocus] = useState<Focus | null>(null);
	const [unread, setUnread] = useState<readonly SightId[]>([]);
	const [isNotebookOpen, setIsNotebookOpen] = useState(false);
	const canvas = useRef<HTMLCanvasElement>(null);
	const coordinates = useRef<HTMLElement>(null);
	const eyepiece = useRef<Eyepiece>(null);

	const nameOf = (id: SightId) => t(`house.telescope.sights.${id}.name`);
	const latest = useRef({ found, nameOf });
	useEffect(() => {
		latest.current = { found, nameOf };
	});

	useEffect(() => {
		const opened = new Eyepiece({
			canvas: canvas.current!,
			found: [...latest.current.found.keys()],
			nameOf: (id) => latest.current.nameOf(id),
			reducedMotion,
			onFocus: setFocus,
			onFind: (id) => {
				setFound((found) => new Map(found).set(id, Date.now()));
				setUnread((unread) => [...unread, id]);
				FOUND_CHORD.forEach((note, i) => screen.sound.pluck(note, 0.12, 1.2, i * 0.09));
			},
			// Straight to the page: it changes on every frame
			onAim: (aim) => {
				coordinates.current!.textContent = formatAim(aim);
			},
		});
		eyepiece.current = opened;
		canvas.current!.focus({ preventScroll: true });
		return () => opened.dispose();
	}, [screen, reducedMotion]);

	useEffect(() => eyepiece.current?.setPaused(isNotebookOpen), [isNotebookOpen]);

	useEffect(() => saveDiscoveries(found), [found]);

	useEffect(() => {
		if (found.size === SIGHTS.length) onAchieve("wholeSky");
	}, [found, onAchieve]);

	const seen = focus?.state === "found" ? focus.id : null;
	useEffect(() => {
		if (!seen) return;
		if (seen in BODIES) onAchieve("astronomer", seen);
		if (seen === "gamepad") onAchieve("lostConstellation");
	}, [seen, onAchieve]);

	const closeNotebook = () => setIsNotebookOpen(false);

	const title = seen ? nameOf(seen) : focus ? t("house.telescope.something") : t("house.telescope.openSky");
	const hint = seen
		? t(`house.telescope.sights.${seen}.note`)
		: focus && t(focus.state === "far" ? "house.telescope.closer" : "house.telescope.holdStill");

	return (
		<section
			className="telescope"
			role="dialog"
			aria-modal="true"
			aria-label={t("house.roof.objects.telescope")}
			onKeyDown={({ key }) => {
				if (key === "Escape") screen.close();
			}}
		>
			<canvas ref={canvas} tabIndex={0} role="application" aria-label={t("house.telescope.canvas")} />
			<p className="visually-hidden" role="status">{focus && `${title}. ${hint}`}</p>
			<div className="telescope-here" aria-hidden="true">
				{title}
				<small hidden={!hint}>{hint}</small>
				<small ref={coordinates} hidden={Boolean(hint)} />
			</div>
			<button type="button" className="telescope-open" onClick={() => setIsNotebookOpen(true)}>
				{t("house.telescope.notebook")} {found.size}/{SIGHTS.length}
			</button>
			<button type="button" className="telescope-leave" onClick={screen.close}>{t("house.ui.leaveGame")}</button>
			<div className="telescope-zoom">
				<button type="button" aria-label={t("house.telescope.zoomIn")} onClick={() => eyepiece.current?.zoom(1 / ZOOM_STEP)}>
					<IoAdd aria-hidden="true" />
				</button>
				<button type="button" aria-label={t("house.telescope.zoomOut")} onClick={() => eyepiece.current?.zoom(ZOOM_STEP)}>
					<IoRemove aria-hidden="true" />
				</button>
			</div>
			{isNotebookOpen && (
				<Notebook
					found={found}
					unread={unread}
					sound={screen.sound}
					reducedMotion={reducedMotion}
					onRead={(read) => setUnread((unread) => unread.filter((id) => id !== read))}
					onClose={closeNotebook}
					onGo={(id) => {
						closeNotebook();
						eyepiece.current?.goTo(id);
					}}
				/>
			)}
		</section>
	);
};

export default Telescope;
