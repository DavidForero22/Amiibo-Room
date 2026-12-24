import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { TOTAL, type AchievementId, type Place } from "../achievements/catalogue";
import { isSecret } from "../planQueries";
import type { BuiltRoomId } from "../rooms";
import type { Won } from "../state/achievements";
import SheetCell from "./stampSheet/SheetCell";
import { SheetFilters, SheetOrder } from "./stampSheet/SheetControls";
import { layOut, originOf } from "./stampSheet/sheetLayout";
import { arrange, FIRST_VIEW, hasFilters, matches, stampsOf, starsOf, type Cell, type Stamp, type View } from "./stampSheet/sheetOrder";
import StampDetail, { type StampMove } from "./stampSheet/StampDetail";
import StampTip from "./stampSheet/StampTip";
import { useReordering, useSizeOf } from "./stampSheet/useSheetMotion";
import { useStampTip } from "./stampSheet/useStampTip";

interface Props {
	won: Won;
	visited: readonly BuiltRoomId[];
	onClose: () => void;
}

interface Detail {
	number: number;
	move: StampMove;
	/** How many have been opened: each time starts over. */
	turn: number;
}

/**
 * All the achievements, as a sheet of stamps. Those still to be won are not
 * printed yet: only their difficulty and their place are known.
 */
const Achievements: React.FC<Props> = ({ won, visited, onClose }) => {
	const { t, i18n } = useTranslation();
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const closeButton = useRef<HTMLButtonElement>(null);
	const area = useRef<HTMLDivElement>(null);
	const sheet = useRef<HTMLDivElement>(null);
	const [view, setView] = useState(FIRST_VIEW);
	const [isFiltering, setIsFiltering] = useState(false);
	const [detail, setDetail] = useState<Detail | null>(null);
	const [isLeaving, setIsLeaving] = useState(false);
	const tip = useStampTip();
	const size = useSizeOf(area);
	const remember = useReordering(sheet);

	useEffect(() => {
		if (!dialog.current?.open) dialog.current?.showModal();
		closeButton.current?.focus({ preventScroll: true });
	}, []);

	const isPlaceKnown = (place: Place) => place === "house" || !isSecret(place) || visited.includes(place);
	const placeName = (place: Place) => {
		if (place === "house") return t("house.achievements.anywhere");
		return isPlaceKnown(place) ? t(`house.${place}.short`) : "???";
	};
	const nameOf = (id: AchievementId) => t(`house.achievements.list.${id}.name`);

	const stamps = useMemo(() => stampsOf(won), [won]);
	const cells = arrange(stamps, view, nameOf, i18n.resolvedLanguage);
	const seen = stamps.filter((stamp) => matches(stamp, view));
	const { columns, width, zoom, doesScroll } = layOut(cells.length, size);

	/** What is said of each one: nothing that gives away how it is won. */
	const describe = (cell: Cell) => {
		if (!cell.id) return { name: t("house.achievements.free.name"), text: t("house.achievements.free.text") };
		if (cell.wonAt) return { name: nameOf(cell.id), text: t(`house.achievements.list.${cell.id}.how`) };
		return {
			name: "???",
			text: t("house.achievements.blank", { rarity: t(`house.achievements.rarity.${cell.rarity}`), place: placeName(cell.place) }),
		};
	};
	const labelOf = (cell: Cell) => {
		const { name, text } = describe(cell);
		return `${cell.number}. ${name === "???" ? "" : `${name}. `}${text}`;
	};

	const change = (next: View) => {
		tip.hide();
		remember();
		area.current?.scrollTo(0, 0);
		setView(next);
	};
	const toggleFilters = (isOpen: boolean) => {
		tip.hide();
		setIsFiltering(isOpen);
	};

	const cellOf = (number: number) => sheet.current?.querySelector<HTMLElement>(`[data-number="${number}"]`) ?? null;
	const stampAt = useCallback((number: number) => {
		const cell = sheet.current?.querySelector(`[data-number="${number}"]`);
		// After going through several, it may be out of sight
		cell?.scrollIntoView({ block: "nearest" });
		return cell?.firstElementChild ?? null;
	}, []);

	const isDetailOpen = detail !== null && detail.move !== "return";
	const openable = cells.filter((cell): cell is Stamp => cell.id !== undefined);
	const index = openable.findIndex(({ number }) => number === detail?.number);
	const told = tip.target && cells.find(({ number }) => number === tip.target?.number);

	const open = (number: number) => {
		tip.hide();
		setDetail((before) => ({ number, move: "open", turn: (before?.turn ?? 0) + 1 }));
	};
	const putBack = () => setDetail((now) => now && { ...now, move: "return" });
	const leave = () => {
		tip.hide();
		setIsFiltering(false);
		setIsLeaving(true);
	};
	/** One thing at a time: the stamp, the filters and then the sheet. */
	const stepBack = () => {
		if (isDetailOpen) putBack();
		else if (isFiltering) toggleFilters(false);
		else leave();
	};

	return (
		<dialog
			ref={dialog}
			className="house-dialog house-achievements"
			aria-labelledby={titleId}
			data-leaving={isLeaving || undefined}
			onKeyDown={(event) => {
				if (event.key !== "Escape") return;
				// Left to the browser, the second time in a row it would close at once
				event.preventDefault();
				stepBack();
			}}
			onCancel={(event) => {
				event.preventDefault();
				stepBack();
			}}
			onClose={onClose}
			onClick={({ target, currentTarget }) => {
				if (target === currentTarget) leave();
				else if (isFiltering && !(target as Element).closest(".sheet-filters")) toggleFilters(false);
			}}
			onAnimationEnd={({ target, currentTarget, pseudoElement }) =>
				isLeaving && target === currentTarget && !pseudoElement && currentTarget.close()
			}
		>
			<div>
				<header inert={isDetailOpen}>
					<h2 id={titleId}>{t("house.achievements.title")}</h2>
					<p aria-live="polite">
						{t("house.achievements.progress", { won: seen.filter(({ wonAt }) => wonAt).length, total: hasFilters(view) ? seen.length : TOTAL })}
					</p>
					<SheetOrder view={view} onChange={change} />
					<SheetFilters
						stamps={stamps}
						view={view}
						placeName={placeName}
						isPlaceKnown={isPlaceKnown}
						isOpen={isFiltering}
						onChange={change}
						onToggle={toggleFilters}
					/>
					<button ref={closeButton} type="button" className="sheet-close" aria-keyshortcuts="Escape" onClick={leave}>
						<span className="visually-hidden">{t("house.achievements.close")}</span>
						<kbd aria-hidden="true">Esc</kbd>
						<IoClose aria-hidden="true" />
					</button>
				</header>
				<div ref={area} className="sheet-area" data-scrolls={doesScroll || undefined} inert={isDetailOpen} onScroll={tip.hide}>
					<div
						ref={sheet}
						className="sheet-stamps"
						style={{ "--columns": columns, "--width": `${width}px`, "--zoom": zoom } as React.CSSProperties}
						onPointerOver={({ target, pointerType }) => pointerType !== "touch" && !isFiltering && tip.show(target)}
						onPointerLeave={tip.hide}
						onFocus={({ target }) => target.matches(":focus-visible") && tip.show(target)}
						onBlur={tip.hide}
						onClick={({ target }) => {
							const number = Number((target as Element).closest<HTMLElement>(".sheet-cell")?.dataset.number);
							if (openable.some((stamp) => stamp.number === number)) open(number);
						}}
					>
						{size.width > 0 && cells.map((cell, i) => {
							const { x, y } = originOf(i, cells.length, columns);
							return (
								<SheetCell
									key={cell.number}
									number={cell.number}
									id={cell.id && cell.wonAt ? cell.id : undefined}
									stars={cell.id ? starsOf(cell.rarity) : 0}
									label={labelOf(cell)}
									isAway={detail?.number === cell.number}
									x={x}
									y={y}
								/>
							);
						})}
					</div>
					{!cells.length && (
						<div className="sheet-none">
							<p>{t("house.achievements.filter.none")}</p>
							<button type="button" onClick={() => change({ ...view, rarities: [], place: null })}>{t("house.achievements.filter.clear")}</button>
						</div>
					)}
				</div>
				<StampTip target={tip.target} {...(told ? describe(told) : { name: "", text: "" })} />
				{detail && openable[index] && (
					<StampDetail
						key={detail.turn}
						stamp={openable[index]}
						move={detail.move}
						placeName={placeName(openable[index].place)}
						previous={openable[index - 1]}
						next={openable[index + 1]}
						stampAt={stampAt}
						onTurn={({ number }, move) => setDetail({ ...detail, number, move })}
						onReturn={putBack}
						onReturned={() => {
							setDetail(null);
							cellOf(detail.number)?.focus({ preventScroll: true });
						}}
					/>
				)}
			</div>
		</dialog>
	);
};

export default Achievements;
