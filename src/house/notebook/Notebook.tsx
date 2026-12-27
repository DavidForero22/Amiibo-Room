import "@fontsource/patrick-hand/latin-400.css";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import type { facts } from "../../i18n/locales/details.en";
import type { Sound } from "../engine/sound";
import type { Discoveries } from "../state/discoveries";
import { SIGHTS, type Sight, type SightId } from "../telescope/sights";
import { enter, leave, type NotebookParts } from "./entrance";
import { linksTo } from "./links";
import { PageTurner } from "./PageTurner";
import SightSketch from "./SightSketch";

interface Props {
	found: Discoveries;
	/** Discovered since the last time it was open. It opens at the newest one. */
	unread: readonly SightId[];
	sound: Sound;
	reducedMotion: boolean;
	onRead: (id: SightId) => void;
	onGo: (id: SightId) => void;
	onClose: () => void;
}

type FactName = keyof typeof facts;

const KEYS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };

/** Wide enough for the two halves of a sheet side by side. */
const spread = window.matchMedia("(min-width: 900px) and (min-aspect-ratio: 5/4)");
const watchSpread = (onChange: () => void) => {
	spread.addEventListener("change", onChange);
	return () => spread.removeEventListener("change", onChange);
};

interface Sheet {
	key: string;
	sight?: Sight;
	/** On a narrow pad, the second sheet of a sight: what to know about it. */
	isMore?: boolean;
}

/** The first sheet is the index. Then one for each sight, or two if it has to be split. */
const sheetsFor = (isWide: boolean, found: Discoveries): Sheet[] => [
	{ key: "index" },
	...SIGHTS.flatMap((sight): Sheet[] => {
		const first = { key: sight.id, sight };
		return isWide || !found.has(sight.id) ? [first] : [first, { key: `${sight.id}+`, sight, isMore: true }];
	}),
];

/** A key that is not there was the second half of a sheet that is now whole. */
const pageOf = (sheets: readonly Sheet[], key: string) => {
	const page = sheets.findIndex((sheet) => sheet.key === key);
	return page >= 0 ? page : Math.max(0, sheets.findIndex((sheet) => sheet.key === key.replace("+", "")));
};

/** A field notepad, with handwritten notes about each thing discovered through the telescope. */
const Notebook: React.FC<Props> = ({ found, unread, sound, reducedMotion, onRead, onGo, onClose }) => {
	const { t } = useTranslation();
	const isWide = useSyncExternalStore(watchSpread, () => spread.matches);
	const sheets = useMemo(() => sheetsFor(isWide, found), [isWide, found]);
	/** The key of the sheet on top, which stays when the sheets are counted anew. */
	const [spot, setSpot] = useState<string>(() => unread.at(-1) ?? "index");
	const page = pageOf(sheets, spot);
	const lastPage = sheets.length - 1;
	/** Sheets that have been needed. Writing all of them from the start would be slow. */
	const [written, setWritten] = useState<readonly string[]>([]);
	const dialog = useRef<HTMLDialogElement>(null);
	const pad = useRef<HTMLDivElement>(null);
	const shadow = useRef<HTMLDivElement>(null);
	const tab = useRef<HTMLButtonElement>(null);
	const bar = useRef<HTMLDivElement>(null);
	const closer = useRef<HTMLButtonElement>(null);
	const turner = useRef<PageTurner>(null);
	const [isLeaving, setIsLeaving] = useState(false);

	const partsOf = (): NotebookParts => ({
		dialog: dialog.current!,
		pad: pad.current!,
		tab: tab.current!,
		controls: [closer.current!, bar.current!],
	});

	const latest = useRef({ onRead, spot });
	useEffect(() => {
		latest.current = { onRead, spot };
	});

	// Closed while it is still in the page, it gives the focus back
	useLayoutEffect(() => {
		const opened = dialog.current!;
		opened.showModal();
		pad.current!.focus({ preventScroll: true });
		return () => opened.close();
	}, []);

	useLayoutEffect(() => {
		if (!reducedMotion) enter(partsOf());
	}, [reducedMotion]);

	/** Puts the pad away, and then does what it was closed for. */
	const leaveTo = async (next: () => void) => {
		if (isLeaving) return;
		setIsLeaving(true);
		if (!reducedMotion) await leave(partsOf());
		next();
	};

	/** What was pressed may go away with its page, and the keys would have nowhere to go. */
	const holdPad = () => pad.current!.focus({ preventScroll: true });

	useEffect(() => {
		const created = new PageTurner({
			pad: pad.current!,
			sheets: [...pad.current!.querySelectorAll<HTMLElement>(".notebook-sheet")],
			shadow: shadow.current!,
			page: pageOf(sheets, latest.current.spot),
			reducedMotion,
			onNeed: (pages) => flushSync(() => setWritten((written) => [...new Set([...written, ...pages.map((page) => sheets[page].key)])])),
			onTurn: (page) => setSpot(sheets[page].key),
			onRest: (page) => {
				const { sight } = sheets[page];
				if (sight) latest.current.onRead(sight.id);
			},
			onRustle: (isForward, seconds) => sound.rustle(isForward, seconds),
		});
		turner.current = created;
		return () => created.dispose();
	}, [sheets, reducedMotion, sound]);

	const { sight } = sheets[page];
	const isFound = sight && found.has(sight.id);
	const turnTo = (key: string) => {
		holdPad();
		turner.current?.open(pageOf(sheets, key));
	};
	const indexButton = (sight: Sight) => (
		<button
			key={sight.id}
			type="button"
			aria-label={found.has(sight.id) ? t(`house.telescope.sights.${sight.id}.name`) : t("house.telescope.undiscovered")}
			onClick={() => turnTo(sight.id)}
		>
			{found.has(sight.id) ? <SightSketch sight={sight} isSmall /> : <span>?</span>}
		</button>
	);

	return (
		<dialog
			ref={dialog}
			className="notebook"
			data-wide={isWide || undefined}
			data-leaving={isLeaving || undefined}
			aria-label={t("house.telescope.notebook")}
			onCancel={(event) => {
				event.preventDefault();
				leaveTo(onClose);
			}}
			onKeyDown={(event) => {
				// The telescope below has nothing to do with it
				event.stopPropagation();
				if (!KEYS[event.key]) return;
				holdPad();
				turner.current?.turn(KEYS[event.key]);
			}}
		>
			<div className="notebook-desk">
				<div ref={pad} className="notebook-pad" tabIndex={-1} style={{ "--read": page / lastPage } as React.CSSProperties}>
					<div className="notebook-board" />
					{[0, 1, 2].map((i) => <div key={i} className="notebook-under" style={{ "--depth": i } as React.CSSProperties} />)}
					{sheets.map(({ key, sight, isMore }, i) => (
						<div key={key} className="notebook-sheet">
							{(i === page || written.includes(key)) && (!sight ? (
								<>
									<h2>{t("house.telescope.myStars")}</h2>
									<Tally count={found.size} />
									{isWide ? (
										<div className="notebook-spread">
											{[SIGHTS.slice(0, 20), SIGHTS.slice(20)].map((half, i) => (
												<div key={i} className="notebook-index is-half">{half.map(indexButton)}</div>
											))}
										</div>
									) : <div className="notebook-index">{SIGHTS.map(indexButton)}</div>}
								</>
							) : found.has(sight.id) ? (
								isWide ? (
									<>
										<div className="notebook-half"><Notes sight={sight} foundOn={found.get(sight.id)!} /></div>
										<div className="notebook-half"><About sight={sight} /></div>
									</>
								) : isMore ? <About sight={sight} isAlone /> : <Notes sight={sight} foundOn={found.get(sight.id)!} />
							) : <Missing sight={sight} />)}
						</div>
					))}
					<div ref={shadow} className="notebook-cast" />
					<div className="notebook-wire" />
					<button
						ref={tab}
						type="button"
						className="notebook-tab"
						data-out={isFound || undefined}
						onClick={() => sight && leaveTo(() => onGo(sight.id))}
					>
						{t("house.telescope.seeInSky")}
					</button>
				</div>
			</div>
			<div ref={bar} className="notebook-bar">
				<button type="button" disabled={page === 0} onClick={() => turner.current?.turn(-1)}>{t("house.telescope.previous")}</button>
				<button type="button" disabled={page === 0} onClick={() => turner.current?.open(0)}>{t("house.telescope.index")}</button>
				<button type="button" disabled={page === lastPage} onClick={() => turner.current?.turn(1)}>{t("house.telescope.next")}</button>
			</div>
			<button ref={closer} type="button" className="notebook-close" aria-keyshortcuts="Escape" onClick={() => leaveTo(onClose)}>
				{t("house.telescope.close")}
				<kbd aria-hidden="true">Esc</kbd>
			</button>
			<p className="visually-hidden" role="status">
				{t("house.telescope.page", { page, pages: lastPage })}
			</p>
		</dialog>
	);
};

/** How many there are so far, and a line that grows with them. */
const Tally: React.FC<{ count: number }> = ({ count }) => {
	const { t } = useTranslation();
	const line = "M4 9Q80 5 150 9T296 8";

	return (
		<div className="notebook-tally">
			<p>{t("house.telescope.noted", { noted: count, total: SIGHTS.length })}</p>
			<svg viewBox="0 0 300 16" aria-hidden="true">
				<path d={line} />
				{count > 0 && <path d={line} pathLength={SIGHTS.length} strokeDasharray={`${count} ${SIGHTS.length}`} />}
			</svg>
		</div>
	);
};

/** The printed part: the data, a few lines about it and where to read more. */
const About: React.FC<{ sight: Sight; isAlone?: boolean }> = ({ sight, isAlone }) => {
	const { t, i18n } = useTranslation();
	const data = t(`house.telescope.details.${sight.id}.facts`, { returnObjects: true }) as Partial<Record<FactName, string>>;
	const { wikipedia, nasa } = linksTo(sight.id, i18n.language);
	const link = (href: string, name: string) => (
		<a href={href} target="_blank" rel="noreferrer" draggable={false} title={t("house.telescope.newTab")}>
			{t("house.telescope.readOn")}: {name} ↗
		</a>
	);

	return (
		<>
			{/* On a sheet of its own it has to say what it is about */}
			<h3>{isAlone ? t(`house.telescope.sights.${sight.id}.name`) : t("house.telescope.knowMore")}</h3>
			<dl className="notebook-facts">
				{(Object.entries(data) as [FactName, string][]).map(([name, value]) => (
					<div key={name}>
						<dt>{t(`house.telescope.facts.${name}`)}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
			<p className="notebook-about">{t(`house.telescope.details.${sight.id}.about`)}</p>
			<p className="notebook-links">
				{link(wikipedia, "Wikipedia")}
				{nasa && link(nasa, "NASA")}
			</p>
		</>
	);
};

/** A sheet still blank, but for where to look. */
const Missing: React.FC<{ sight: Sight }> = ({ sight }) => {
	const { t } = useTranslation();

	return (
		<>
			<p className="notebook-missing" aria-label={t("house.telescope.undiscovered")}>?</p>
			<p className="notebook-hint">{t(`house.telescope.sights.${sight.id}.hint`)}</p>
		</>
	);
};

const Notes: React.FC<{ sight: Sight; foundOn: number }> = ({ sight, foundOn }) => {
	const { t, i18n } = useTranslation();
	const date = useMemo(
		() => new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "long" }).format(foundOn),
		[i18n.language, foundOn],
	);
	const note = `house.telescope.notes.${sight.id}` as const;

	return (
		<>
			<h2>{t(`house.telescope.sights.${sight.id}.name`)}</h2>
			<div><SightSketch sight={sight} label={t(`${note}.label`)} /></div>
			<p className="notebook-red">{t(`${note}.when`)}</p>
			<p>{t(`${note}.fact`)}</p>
			<p className="notebook-aside">{t(`${note}.more`)}</p>
			<p className="notebook-date">{t("house.telescope.writtenOn", { date })}</p>
		</>
	);
};

export default Notebook;
