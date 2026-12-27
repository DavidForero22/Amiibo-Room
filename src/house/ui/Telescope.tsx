import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoAdd, IoChevronBack, IoChevronDown, IoChevronForward, IoChevronUp, IoRemove } from "react-icons/io5";
import type { Achieve } from "../achievements/catalogue";
import type { Screen } from "../engine/screen";
import Notebook from "../notebook/Notebook";
import { readDiscoveries, saveDiscoveries } from "../state/discoveries";
import { BODIES } from "../telescope/bodies";
import { Eyepiece, type Focus } from "../telescope/Eyepiece";
import FoundNotice from "./FoundNotice";
import { SIGHTS, type SightId } from "../telescope/sights";
import "../../styles/house-telescope.css";
import "../../styles/house-notebook.css";

export interface TelescopeProps {
	screen: Screen;
	reducedMotion: boolean;
	/** Buttons to move the sky without dragging it. */
	hasArrows: boolean;
	onAchieve: Achieve;
}

const ZOOM_STEP = 1.5;
/** In pixels: what is in the middle has to be able to stay there. */
const SLIDE_STEP = 60;
const ARROWS = [
	{ name: "lookUp", Icon: IoChevronUp, slide: [0, SLIDE_STEP] },
	{ name: "lookLeft", Icon: IoChevronBack, slide: [SLIDE_STEP, 0] },
	{ name: "lookRight", Icon: IoChevronForward, slide: [-SLIDE_STEP, 0] },
	{ name: "lookDown", Icon: IoChevronDown, slide: [0, -SLIDE_STEP] },
] as const;

/** Looking through the telescope: a sky to wander around, where what stays in the middle of the lens is discovered. */
const Telescope: React.FC<TelescopeProps> = ({ screen, reducedMotion, hasArrows, onAchieve }) => {
	const { t } = useTranslation();
	const [found, setFound] = useState(readDiscoveries);
	const [focus, setFocus] = useState<Focus | null>(null);
	const [unread, setUnread] = useState<readonly SightId[]>([]);
	const [isNotebookOpen, setIsNotebookOpen] = useState(false);
	const [isLeaving, setIsLeaving] = useState(false);
	/** Counts the things found in this look, so that each one is written anew. */
	const [notice, setNotice] = useState(0);
	const [isNoticeShown, setIsNoticeShown] = useState(false);
	const canvas = useRef<HTMLCanvasElement>(null);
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
				setNotice((notice) => notice + 1);
				setIsNoticeShown(true);
				screen.sound.discovery();
			},
		});
		eyepiece.current = opened;
		canvas.current!.focus({ preventScroll: true });
		return () => opened.dispose();
	}, [screen, reducedMotion]);

	useEffect(() => eyepiece.current?.setPaused(isNotebookOpen), [isNotebookOpen]);

	useEffect(() => saveDiscoveries(found), [found]);

	useEffect(() => {
		if (found.size >= SIGHTS.length / 2) onAchieve("halfSky");
		if (found.size === SIGHTS.length) onAchieve("wholeSky");
	}, [found, onAchieve]);

	const seen = focus?.state === "found" ? focus.id : null;
	useEffect(() => {
		if (!seen) return;
		if (seen in BODIES) onAchieve("astronomer", seen);
	}, [seen, onAchieve]);

	const closeNotebook = () => setIsNotebookOpen(false);

	/** The lens closes before the room is back. */
	const leave = () => {
		if (reducedMotion) return screen.close();
		screen.uncover?.();
		setIsLeaving(true);
	};

	const title = seen ? nameOf(seen) : t("house.telescope.something");
	const hint = seen
		? t(`house.telescope.sights.${seen}.note`)
		: focus && t(focus.state === "far" ? "house.telescope.closer" : "house.telescope.holdStill");

	return (
		<section
			className="telescope"
			data-leaving={isLeaving || undefined}
			role="dialog"
			aria-modal="true"
			aria-label={t("house.bedroom.objects.telescope")}
			onKeyDown={({ key }) => {
				if (key === "Escape") leave();
			}}
		>
			{/* Black for a moment, between the sky and the room */}
			{isLeaving && <div className="telescope-dark" onAnimationEnd={screen.close} />}
			<canvas ref={canvas} tabIndex={0} role="application" aria-label={t("house.telescope.canvas")} />
			<p className="visually-hidden" role="status">{focus && `${title}. ${hint}`}</p>
			<button type="button" className="telescope-open" onClick={() => setIsNotebookOpen(true)}>
				{t("house.telescope.notebook")}
			</button>
			<button type="button" className="telescope-leave" aria-keyshortcuts="Escape" onClick={leave}>
				{t("house.ui.leaveGame")}
				<kbd aria-hidden="true">Esc</kbd>
			</button>
			<div className="telescope-zoom">
				<button type="button" aria-label={t("house.telescope.zoomIn")} onClick={() => eyepiece.current?.zoom(1 / ZOOM_STEP)}>
					<IoAdd aria-hidden="true" />
				</button>
				<button type="button" aria-label={t("house.telescope.zoomOut")} onClick={() => eyepiece.current?.zoom(ZOOM_STEP)}>
					<IoRemove aria-hidden="true" />
				</button>
			</div>
			{isNoticeShown && !isLeaving && <FoundNotice key={notice} reducedMotion={reducedMotion} onDone={() => setIsNoticeShown(false)} />}
			{isLeaving && <div className="telescope-ring" />}
			{hasArrows && (
				<div className="telescope-arrows">
					{ARROWS.map(({ name, Icon, slide: [x, y] }) => (
						<button key={name} type="button" aria-label={t(`house.ui.${name}`)} onClick={() => eyepiece.current?.slide(x, y)}>
							<Icon aria-hidden="true" />
						</button>
					))}
				</div>
			)}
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
