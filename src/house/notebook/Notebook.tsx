import "@fontsource/patrick-hand/latin-400.css";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import type { Sound } from "../engine/sound";
import type { Discoveries } from "../state/discoveries";
import { SIGHTS, type Sight, type SightId } from "../telescope/sights";
import { PageTurner } from "./PageTurner";
import SightSketch from "./SightSketch";

interface Props {
	found: Discoveries;
	/** Discovered since the last time it was open. They write themselves when they are reached. */
	unread: readonly SightId[];
	sound: Sound;
	reducedMotion: boolean;
	onRead: (id: SightId) => void;
	onGo: (id: SightId) => void;
	onClose: () => void;
}

const LAST_PAGE = SIGHTS.length;
const KEYS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };

/** Page of a sight. The first one is the index. */
const pageOf = (id: SightId) => SIGHTS.findIndex((sight) => sight.id === id) + 1;

/** A field notepad, with a sheet of handwritten notes for each thing discovered through the telescope. */
const Notebook: React.FC<Props> = ({ found, unread, sound, reducedMotion, onRead, onGo, onClose }) => {
	const { t } = useTranslation();
	const [fresh] = useState(unread);
	const [firstPage] = useState(() => (fresh.length ? pageOf(fresh.at(-1)!) : 0));
	const [page, setPage] = useState(firstPage);
	/** Sheets that have been needed. Writing all of them from the start would be slow. */
	const [written, setWritten] = useState<readonly number[]>([firstPage]);
	const [reached, setReached] = useState<readonly SightId[]>([]);
	const dialog = useRef<HTMLDialogElement>(null);
	const pad = useRef<HTMLDivElement>(null);
	const shadow = useRef<HTMLDivElement>(null);
	const turner = useRef<PageTurner>(null);

	const latest = useRef({ onRead });
	useEffect(() => {
		latest.current = { onRead };
	});

	// Closed while it is still in the page, it gives the focus back
	useLayoutEffect(() => {
		const opened = dialog.current!;
		opened.showModal();
		pad.current!.focus({ preventScroll: true });
		return () => opened.close();
	}, []);

	useEffect(() => {
		const created = new PageTurner({
			pad: pad.current!,
			sheets: [...pad.current!.querySelectorAll<HTMLElement>(".notebook-sheet")],
			shadow: shadow.current!,
			page: firstPage,
			reducedMotion,
			onNeed: (pages) => flushSync(() => setWritten((written) => [...new Set([...written, ...pages])])),
			onTurn: setPage,
			onRest: (page) => {
				const sight = SIGHTS[page - 1];
				if (!sight) return;
				setReached((reached) => (reached.includes(sight.id) ? reached : [...reached, sight.id]));
				latest.current.onRead(sight.id);
			},
			onRustle: (isForward, seconds) => sound.rustle(isForward, seconds),
		});
		turner.current = created;
		return () => created.dispose();
	}, [firstPage, reducedMotion, sound]);

	const inkOf = (id: SightId) => {
		if (!fresh.includes(id)) return "";
		return reached.includes(id) ? "is-writing" : "is-unwritten";
	};

	const sight = SIGHTS[page - 1];
	const isFound = sight && found.has(sight.id);

	return (
		<dialog
			ref={dialog}
			className="notebook"
			aria-label={t("house.telescope.notebook")}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onKeyDown={(event) => {
				// The telescope below has nothing to do with it
				event.stopPropagation();
				if (KEYS[event.key]) turner.current?.turn(KEYS[event.key]);
			}}
		>
			<div className="notebook-desk">
				<div ref={pad} className="notebook-pad" tabIndex={-1} style={{ "--read": page / LAST_PAGE } as React.CSSProperties}>
					<div className="notebook-board" />
					{[0, 1, 2].map((i) => <div key={i} className="notebook-under" style={{ "--depth": i } as React.CSSProperties} />)}
					<div className="notebook-sheet">
						{written.includes(0) && (
							<>
								<h2>{t("house.telescope.myStars")}</h2>
								<div className="notebook-index">
									{SIGHTS.map((sight) => (
										<button
											key={sight.id}
											type="button"
											aria-label={found.has(sight.id) ? t(`house.telescope.sights.${sight.id}.name`) : t("house.telescope.undiscovered")}
											onClick={() => turner.current?.open(pageOf(sight.id))}
										>
											{found.has(sight.id) ? <SightSketch sight={sight} isSmall /> : "?"}
										</button>
									))}
								</div>
							</>
						)}
					</div>
					{SIGHTS.map((sight, i) => (
						<div key={sight.id} className={`notebook-sheet ${inkOf(sight.id)}`}>
							{written.includes(i + 1) && (found.has(sight.id)
								? <Notes sight={sight} foundOn={found.get(sight.id)!} />
								: <p className="notebook-missing" aria-label={t("house.telescope.undiscovered")}>?</p>)}
						</div>
					))}
					<div ref={shadow} className="notebook-cast" />
					<div className="notebook-wire" />
				</div>
			</div>
			<div className="notebook-bar">
				<button type="button" disabled={page === 0} onClick={() => turner.current?.turn(-1)}>{t("house.telescope.previous")}</button>
				<button type="button" disabled={page === 0} onClick={() => turner.current?.open(0)}>{t("house.telescope.index")}</button>
				<button type="button" disabled={page === LAST_PAGE} onClick={() => turner.current?.turn(1)}>{t("house.telescope.next")}</button>
				<button type="button" disabled={!isFound} onClick={() => sight && onGo(sight.id)}>{t("house.telescope.seeInSky")}</button>
				<button type="button" onClick={onClose}>{t("house.telescope.close")}</button>
			</div>
			<p className="visually-hidden" role="status">
				{t("house.telescope.page", { page, pages: LAST_PAGE })}
			</p>
		</dialog>
	);
};

/** Each paragraph is written after the one before. */
const Notes: React.FC<{ sight: Sight; foundOn: number }> = ({ sight, foundOn }) => {
	const { t, i18n } = useTranslation();
	const date = useMemo(
		() => new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "long" }).format(foundOn),
		[i18n.language, foundOn],
	);
	const note = `house.telescope.notes.${sight.id}` as const;

	return (
		<>
			<h2><span>{t(`house.telescope.sights.${sight.id}.name`)}</span></h2>
			<div><SightSketch sight={sight} label={t(`${note}.label`)} /></div>
			<p className="notebook-red"><span>{t(`${note}.when`)}</span></p>
			<p><span>{t(`${note}.fact`)}</span></p>
			<p className="notebook-aside"><span>{t(`${note}.more`)}</span></p>
			<p className="notebook-date"><span>{t("house.telescope.writtenOn", { date })}</span></p>
		</>
	);
};

export default Notebook;
