import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import FigureImage from "../../modules/FigureImage";
import type { Figure } from "../engine/figures/figure";
import type { Carry } from "../engine/HouseEngine";
import { DRAWER } from "../state/placements";

interface Props {
	/** All of them, however many. */
	figures: readonly Figure[];
	isOpen: boolean;
	/** Open only while something is carried: on phones it peeks out. */
	isSprung: boolean;
	/** A figure would fall in here. */
	isOver: boolean;
	onToggle: () => void;
	onTakeOut: (figure: Figure) => void;
	onTakeAllOut: () => void;
	onCarry: (carry: Carry | null) => void;
	onDrop: (carry: Carry) => void;
}

/** One row on wide screens, two on phones. */
const PAGE_SIZE = 8;
const DRAG_THRESHOLD = 6;

/** Where figures wait to be taken to another room. */
const Drawer: React.FC<Props> = ({ figures, isOpen, isSprung, isOver, onToggle, onTakeOut, onTakeAllOut, onCarry, onDrop }) => {
	const { t } = useTranslation();
	const [wantedPage, setPage] = useState(0);
	const slots = useRef<HTMLUListElement>(null);

	const pages = Math.max(1, Math.ceil(figures.length / PAGE_SIZE));
	// The last page may have emptied
	const page = Math.min(wantedPage, pages - 1);
	const shown = figures.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

	const takeOut = (figure: Figure) => {
		onTakeOut(figure);
		// Its button is going away: the focus stays in the drawer
		slots.current?.focus({ preventScroll: true });
	};

	return (
		<section
			className="house-drawer"
			data-open={isOpen || undefined}
			data-sprung={isSprung || undefined}
			data-over={isOver || undefined}
			data-drop={DRAWER}
			aria-label={t("house.drawer.title")}
		>
			<button
				type="button"
				className="house-drawer-front"
				aria-expanded={isOpen}
				aria-controls="house-drawer"
				aria-keyshortcuts="C"
				onClick={onToggle}
			>
				<span>{t("house.drawer.title")}</span>
				<span className="house-drawer-count">{t("house.ui.figures", { count: figures.length })}</span>
				<kbd aria-hidden="true">C</kbd>
			</button>
			<div id="house-drawer" className="house-drawer-tray">
				<ul ref={slots} tabIndex={-1} aria-label={t("house.drawer.title")}>
					{shown.map((figure) => (
						<li key={figure.id}>
							<KeptFigure figure={figure} onTakeOut={takeOut} onCarry={onCarry} onDrop={onDrop} />
						</li>
					))}
					{Array.from({ length: PAGE_SIZE - shown.length }, (_, i) => <li key={i} aria-hidden="true" />)}
				</ul>
				{pages > 1 && (
					<div className="house-drawer-pages">
						<button type="button" aria-label={t("house.drawer.previous")} aria-disabled={page === 0} onClick={() => setPage(Math.max(0, page - 1))}>
							<IoChevronBack aria-hidden="true" />
						</button>
						<p role="status">
							<span className="visually-hidden">{t("house.drawer.page", { page: page + 1, pages })}</span>
							<span aria-hidden="true">{`${page + 1} / ${pages}`}</span>
						</p>
						<button type="button" aria-label={t("house.drawer.next")} aria-disabled={page === pages - 1} onClick={() => setPage(Math.min(pages - 1, page + 1))}>
							<IoChevronForward aria-hidden="true" />
						</button>
					</div>
				)}
				{figures.length > 0 ? (
					<button type="button" className="house-drawer-all" onClick={onTakeAllOut}>
						{t("house.drawer.takeAllOut")}
					</button>
				) : (
					<p className="house-drawer-empty">{t("house.drawer.empty")}</p>
				)}
			</div>
		</section>
	);
};

type KeptProps = Pick<Props, "onTakeOut" | "onCarry" | "onDrop"> & { figure: Figure };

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
				if (!wasDragged) onTakeOut(figure);
			}}
		>
			<FigureImage amiibo={figure} alt="" loading="eager" />
		</button>
	);
};

export default Drawer;
