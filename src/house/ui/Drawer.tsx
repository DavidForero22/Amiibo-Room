import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { IoChevronBack, IoChevronForward, IoFlashOutline } from "react-icons/io5";
import FigureImage from "../../modules/FigureImage";
import type { Figure } from "../engine/figures/figure";
import type { Carry } from "../engine/HouseEngine";
import { DRAWER } from "../state/placements";
import { dropIn, rise, shift, type Point } from "./drawerMotion";
import LetterKey from "./LetterKey";
import { useKeyName } from "./useSingleKeys";

interface Props {
	ref: RefObject<HTMLElement | null>;
	/** All of them, however many. */
	figures: readonly Figure[];
	isOpen: boolean;
	/** Open only while something is carried: on phones it peeks out. */
	isSprung: boolean;
	/** The next Escape closes it. */
	closesWithEscape: boolean;
	/** Being carried, from here or from the room. */
	carried: Figure | null;
	/** What is carried would fall in here. */
	isOver: boolean;
	/** Tapping a figure of the room keeps it. */
	isQuick: boolean;
	/** There is somewhere for figures to go if they come out. */
	canTakeOut: boolean;
	reducedMotion: boolean;
	/** Where a figure that was dragged here was let go. */
	dropPointOf: (id: string) => Point | undefined;
	onToggle: () => void;
	onQuick: () => void;
	onTakeOut: (figure: Figure) => void;
	onTakeAllOut: () => void;
	onCarry: (carry: Carry | null) => void;
	onDrop: (carry: Carry) => void;
}

/** One row on wide screens, two on phones. */
const PAGE_SIZE = 8;
const DRAG_THRESHOLD = 6;
/** What comes from the next page was this far to the right, in pixels. */
const NEXT_PAGE = 40;

/** Where figures wait to be taken to another room. */
const Drawer: React.FC<Props> = (props) => {
	const { ref, figures, isOpen, isSprung, carried, isOver, isQuick, canTakeOut, reducedMotion } = props;
	const { t } = useTranslation();
	const keyName = useKeyName();
	const [wantedPage, setPage] = useState(0);
	/** The page being left, while it slides away. */
	const [leaving, setLeaving] = useState<{ figures: readonly Figure[]; isForward: boolean } | null>(null);
	const [count, setCount] = useState(figures.length);
	const slots = useRef<HTMLUListElement>(null);

	// New ones go first: they have to be seen coming in
	if (figures.length !== count) {
		setCount(figures.length);
		if (figures.length > count) setPage(0);
	}

	const pages = Math.max(1, Math.ceil(figures.length / PAGE_SIZE));
	// The last page may have emptied
	const page = Math.min(wantedPage, pages - 1);
	const shown = figures.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
	const isWanted = carried !== null && !figures.some(({ id }) => id === carried.id);

	useSettling({ slots, figures, page, reducedMotion, dropPointOf: props.dropPointOf });

	const turnTo = (next: number) => {
		if (next < 0 || next >= pages) return;
		setLeaving({ figures: shown, isForward: next > page });
		setPage(next);
	};

	/** Shows the pictures leaving before the figures come out. */
	const letOut = async (ids: readonly string[], out: () => void) => {
		const leave = () => {
			out();
			// Their buttons are going away: the focus stays in the drawer
			slots.current?.focus({ preventScroll: true });
		};
		if (reducedMotion || !canTakeOut) return leave();
		const pictures = ids.flatMap((id) => pictureOf(slots.current!, id) ?? []);
		const flights = rise(pictures);
		await Promise.all(flights.map(({ finished }) => finished));
		leave();
		// Those that did not fit are still here
		flights.forEach((flight) => flight.cancel());
	};

	return (
		<section
			ref={ref}
			className="house-drawer"
			data-open={isOpen || undefined}
			data-sprung={isSprung || undefined}
			data-wanted={isWanted ? (isOver ? "over" : "near") : undefined}
			data-drop={DRAWER}
			aria-label={t("house.drawer.title")}
		>
			<button
				type="button"
				className="house-drawer-front"
				aria-expanded={isOpen}
				aria-controls="house-drawer"
				aria-keyshortcuts={keyName("C")}
				onClick={props.onToggle}
			>
				<span>{t("house.drawer.title")}</span>
				<span className="house-drawer-count">{t("house.ui.figures", { count: figures.length })}</span>
				{props.closesWithEscape ? <kbd aria-hidden="true">Esc</kbd> : <LetterKey>C</LetterKey>}
			</button>
			<div id="house-drawer" className="house-drawer-tray">
				<div
					className="house-drawer-window"
					data-turning={leaving ? (leaving.isForward ? "forward" : "back") : undefined}
					onAnimationEnd={() => setLeaving(null)}
				>
					{leaving && (
						<ul inert className="is-leaving">
							{leaving.figures.map((figure) => (
								<li key={figure.id}><FigureImage amiibo={figure} alt="" loading="eager" /></li>
							))}
							<EmptySlots count={PAGE_SIZE - leaving.figures.length} />
						</ul>
					)}
					<ul key={page} ref={slots} tabIndex={-1} aria-label={t("house.drawer.title")}>
						{shown.map((figure) => (
							<li key={figure.id} data-figure={figure.id} data-lifted={carried?.id === figure.id || undefined}>
								<KeptFigure
									figure={figure}
									onTakeOut={() => void letOut([figure.id], () => props.onTakeOut(figure))}
									onCarry={props.onCarry}
									onDrop={props.onDrop}
								/>
							</li>
						))}
						<EmptySlots count={PAGE_SIZE - shown.length} />
					</ul>
					{figures.length === 0 && !carried && (
						<p className="house-drawer-empty">{t(isQuick ? "house.drawer.emptyQuick" : "house.drawer.empty")}</p>
					)}
				</div>
				{pages > 1 && (
					<div className="house-drawer-pages">
						<button type="button" aria-label={t("house.drawer.previous")} aria-disabled={page === 0} onClick={() => turnTo(page - 1)}>
							<IoChevronBack aria-hidden="true" />
						</button>
						<p role="status">
							<span className="visually-hidden">{t("house.drawer.page", { page: page + 1, pages })}</span>
							<span aria-hidden="true">{`${page + 1} / ${pages}`}</span>
						</p>
						<button type="button" aria-label={t("house.drawer.next")} aria-disabled={page === pages - 1} onClick={() => turnTo(page + 1)}>
							<IoChevronForward aria-hidden="true" />
						</button>
					</div>
				)}
				<div className="house-drawer-actions">
					<button type="button" aria-pressed={isQuick} title={t("house.drawer.quickHelp")} onClick={props.onQuick}>
						<IoFlashOutline aria-hidden="true" />
						{t("house.drawer.quick")}
					</button>
					{figures.length > 0 && (
						<button type="button" onClick={() => void letOut(shown.map(({ id }) => id), props.onTakeAllOut)}>
							{t("house.drawer.takeAllOut")}
						</button>
					)}
				</div>
			</div>
		</section>
	);
};

const EmptySlots: React.FC<{ count: number }> = ({ count }) =>
	Array.from({ length: count }, (_, i) => <li key={i} aria-hidden="true" />);

const pictureOf = (slots: HTMLElement, id: string) =>
	slots.querySelector<HTMLElement>(`[data-figure="${CSS.escape(id)}"] img`);

interface Settling extends Pick<Props, "figures" | "reducedMotion" | "dropPointOf"> {
	slots: RefObject<HTMLUListElement | null>;
	page: number;
}

/** Moves the pictures when the figures change: new ones fall in and the rest make room for them. */
const useSettling = ({ slots, figures, page, reducedMotion, dropPointOf }: Settling) => {
	const before = useRef<{ kept: Set<string>; page: number; spots: Map<string, Point> } | null>(null);

	useLayoutEffect(() => {
		const last = before.current;
		const spots = new Map<string, Point>();
		for (const slot of slots.current!.querySelectorAll<HTMLElement>("[data-figure]")) {
			spots.set(slot.dataset.figure!, { x: slot.offsetLeft, y: slot.offsetTop });
		}
		before.current = { kept: new Set(figures.map(({ id }) => id)), page, spots };
		if (!last || reducedMotion) return;

		for (const [id, spot] of spots) {
			const picture = pictureOf(slots.current!, id);
			if (!picture) continue;
			if (!last.kept.has(id)) dropIn(picture, dropPointOf(id));
			else if (last.page === page) {
				const old = last.spots.get(id) ?? { x: spot.x + NEXT_PAGE, y: spot.y };
				if (old.x !== spot.x || old.y !== spot.y) shift(picture, { x: old.x - spot.x, y: old.y - spot.y });
			}
		}
	}, [slots, figures, page, reducedMotion, dropPointOf]);
};

type KeptProps = Pick<Props, "onCarry" | "onDrop"> & { figure: Figure; onTakeOut: () => void };

/** Tapped, it comes out here. Dragged, it goes wherever it is let go. */
const KeptFigure: React.FC<KeptProps> = ({ figure, onTakeOut, onCarry, onDrop }) => {
	const { t } = useTranslation();
	const press = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);

	const carryAt = ({ clientX: x, clientY: y }: React.PointerEvent): Carry => ({ figure, x, y });

	return (
		<button
			type="button"
			title={figure.name}
			aria-label={t("house.drawer.takeOut", { name: figure.name })}
			onPointerDown={(event) => {
				if (event.button || !event.isPrimary) return;
				press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
				event.currentTarget.setPointerCapture(event.pointerId);
			}}
			onPointerMove={(event) => {
				const from = press.current;
				if (from?.id !== event.pointerId) return;
				from.moved ||= Math.hypot(event.clientX - from.x, event.clientY - from.y) > DRAG_THRESHOLD;
				if (from.moved) onCarry(carryAt(event));
			}}
			onPointerUp={(event) => {
				if (!press.current?.moved) return;
				onDrop(carryAt(event));
				onCarry(null);
			}}
			onPointerCancel={() => {
				press.current = null;
				onCarry(null);
			}}
			onClick={() => {
				const wasDragged = press.current?.moved;
				press.current = null;
				if (!wasDragged) onTakeOut();
			}}
		>
			<FigureImage amiibo={figure} alt="" loading="eager" />
		</button>
	);
};

export default Drawer;
