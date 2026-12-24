import { useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { useMotion } from "../../../context/MotionContext";
import AchievementIcon from "../AchievementIcon";
import { StampFace } from "./SheetCell";
import { starsOf, type Stamp } from "./sheetOrder";

/** How the stamp gets where it is: from the sheet, from the one before or after it, or back to the sheet. */
export type StampMove = "open" | "next" | "previous" | "return";

const OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const fromTo = (from: DOMRect, to: DOMRect) => `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width})`;

interface Props {
	stamp: Stamp;
	move: StampMove;
	placeName: string;
	previous?: Stamp;
	next?: Stamp;
	/** The stamp itself on the sheet, as big as it is seen. */
	stampAt: (number: number) => Element | null;
	onTurn: (stamp: Stamp, move: "next" | "previous") => void;
	onReturn: () => void;
	/** It is back on the sheet. */
	onReturned: () => void;
}

/** A stamp torn from the sheet to look at it closely. */
const StampDetail: React.FC<Props> = ({ stamp, move, placeName, previous, next, stampAt, onTurn, onReturn, onReturned }) => {
	const { t, i18n } = useTranslation();
	const { reduceMotion } = useMotion();
	const root = useRef<HTMLDivElement>(null);
	const close = useRef<HTMLButtonElement>(null);
	const { number, id, rarity, wonAt } = stamp;
	/** Where everything was when the last move was cut short. */
	const leftAt = useRef<{ stamp: DOMRect; parts: Keyframe[] } | null>(null);
	const [landed, setLanded] = useState<number | null>(null);
	const returned = useRef(onReturned);

	useLayoutEffect(() => {
		returned.current = onReturned;
	});

	useLayoutEffect(() => {
		close.current?.focus({ preventScroll: true });
	}, []);

	useLayoutEffect(() => {
		const { current } = root;
		const big = current?.querySelector<HTMLElement>(".sheet-big");
		if (!current || !big) return;
		if (reduceMotion) {
			if (move === "return") returned.current();
			return;
		}
		const parts = [...current.querySelectorAll<HTMLElement>("[data-part]")];
		const [shade, paper, ...words] = parts;
		const before = leftAt.current;
		const to = big.getBoundingClientRect();
		const small = stampAt(number)?.getBoundingClientRect() ?? to;
		let isCut = false;
		let flight: Animation;

		if (move === "open") {
			shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
			paper.animate(
				[{ opacity: 0, transform: "translateY(26px) scale(0.94)" }, { opacity: 1, transform: "none" }],
				{ duration: 460, delay: 50, easing: OUT, fill: "backwards" }
			);
			words.forEach((part, i) =>
				part.animate(
					[{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
					{ duration: 380, delay: 170 + i * 40, easing: OUT, fill: "backwards" }
				)
			);
			// It tilts a little on the way, like a paper picked up by hand
			const x = small.x - to.x;
			const y = small.y - to.y;
			flight = big.animate(
				[
					{ transform: `translate(${x}px, ${y}px) scale(${small.width / to.width}) rotate(0deg)` },
					{
						transform: `translate(${x * 0.3}px, ${y * 0.3 - 14}px) scale(${1 - (1 - small.width / to.width) * 0.3}) rotate(${x < 0 ? -3 : 3}deg)`,
						offset: 0.4,
					},
					{ transform: "translate(0px, 0px) scale(1) rotate(0deg)" },
				],
				{ duration: 520, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)" }
			);
		} else if (move === "return") {
			const [shadeAt, paperAt, ...wordsAt] = before?.parts ?? parts.map(() => ({ opacity: 1, transform: "none" }));
			shade.animate([{ opacity: shadeAt.opacity }, { opacity: 0 }], { duration: 360, easing: "ease-in-out", fill: "forwards" });
			paper.animate([paperAt, { opacity: 0, transform: "translateY(18px) scale(0.96)" }], { duration: 240, easing: "ease-in", fill: "forwards" });
			words.forEach((part, i) =>
				part.animate([wordsAt[i], { opacity: 0, transform: "translateY(6px)" }], { duration: 130, easing: "ease-in", fill: "forwards" })
			);
			flight = big.animate(
				[{ transform: fromTo(before?.stamp ?? to, to) }, { transform: fromTo(small, to) }],
				{ duration: 380, easing: "cubic-bezier(0.4, 0, 0.15, 1)", fill: "forwards" }
			);
		} else {
			const from = { opacity: 0, transform: `translateX(${move === "next" ? 26 : -26}px)` };
			[big, words[0]].forEach((part, i) =>
				part.animate([from, { opacity: 1, transform: "none" }], { duration: 260, delay: i * 30, easing: OUT, fill: "backwards" })
			);
			flight = big.getAnimations()[0];
		}

		flight.onfinish = () => {
			if (isCut) return;
			if (move === "return") returned.current();
			else setLanded(number);
		};
		return () => {
			isCut = true;
			leftAt.current = {
				stamp: big.getBoundingClientRect(),
				parts: parts.map((part) => {
					const { opacity, transform } = getComputedStyle(part);
					return { opacity, transform };
				}),
			};
			[big, ...parts].forEach((part) => part.getAnimations().forEach((animation) => animation.cancel()));
		};
	}, [number, move, reduceMotion, stampAt]);

	const turn = (to: Stamp | undefined, way: "next" | "previous") => {
		if (!to) return;
		onTurn(to, way);
		// The button that has been pressed is about to be disabled
		if (!(way === "next" ? next : previous)) close.current?.focus();
	};

	return (
		<div
			ref={root}
			className="sheet-detail"
			data-returning={move === "return" || undefined}
			onKeyDown={({ key }) => {
				if (key === "ArrowLeft") turn(previous, "previous");
				if (key === "ArrowRight") turn(next, "next");
			}}
		>
			<div className="sheet-shade" data-part onClick={onReturn} />
			<div className="sheet-card" role="group" aria-label={wonAt ? t(`house.achievements.list.${id}.name`) : t("house.achievements.locked")}>
				<div className="sheet-card-paper" data-part />
				<div className="sheet-big">
					<StampFace number={number} id={wonAt ? id : undefined} stars={starsOf(rarity)} />
					{/* Sharper than the image, but too slow to move */}
					{wonAt && (reduceMotion || landed === number) && <AchievementIcon id={id} />}
				</div>
				<div className="sheet-words" data-part aria-live="polite">
					<h3>{wonAt ? t(`house.achievements.list.${id}.name`) : "???"}</h3>
					<p>{wonAt ? t(`house.achievements.list.${id}.how`) : t("house.achievements.detail.blank")}</p>
					<dl>
						<dt>{t("house.achievements.order.rarity.name")}</dt>
						<dd>{t(`house.achievements.rarity.${rarity}`)} <span aria-hidden="true">{"★".repeat(starsOf(rarity))}</span></dd>
						<dt>{t("house.achievements.order.place.name")}</dt>
						<dd>{placeName}</dd>
						{wonAt && (
							<>
								<dt>{t("house.achievements.detail.date")}</dt>
								<dd>{new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: "medium" }).format(new Date(wonAt))}</dd>
							</>
						)}
					</dl>
				</div>
				<nav data-part>
					<button type="button" disabled={!previous} onClick={() => turn(previous, "previous")}>{t("house.achievements.detail.previous")}</button>
					<button type="button" disabled={!next} onClick={() => turn(next, "next")}>{t("house.achievements.detail.next")}</button>
				</nav>
				<button ref={close} type="button" className="sheet-close" data-part aria-keyshortcuts="Escape" onClick={onReturn}>
					<span className="visually-hidden">{t("house.achievements.detail.back")}</span>
					<kbd aria-hidden="true">Esc</kbd>
					<IoClose aria-hidden="true" />
				</button>
			</div>
		</div>
	);
};

export default StampDetail;
