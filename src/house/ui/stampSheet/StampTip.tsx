import { useLayoutEffect, useRef } from "react";
import type { TipTarget } from "./useStampTip";

const GAP = 10;
const MARGIN = 8;

interface Props {
	target: TipTarget | null;
	name: string;
	text: string;
}

/** The name of a stamp and how it is won, under it. What it says is already in the label of the stamp. */
const StampTip: React.FC<Props> = ({ target, name, text }) => {
	const tip = useRef<HTMLDivElement>(null);
	const cell = target?.cell;

	useLayoutEffect(() => {
		const box = tip.current;
		const sheet = box?.offsetParent;
		const stamp = cell?.firstElementChild;
		if (!cell || !stamp || !box || !(sheet instanceof HTMLElement)) return;
		// Its size once it has grown, which may not have finished yet
		const zoom = Number(getComputedStyle(cell).getPropertyValue("--zoom"));
		const [originX, originY] = getComputedStyle(stamp).transformOrigin.split(" ").map(parseFloat);
		const corner = sheet.getBoundingClientRect();
		const place = cell.getBoundingClientRect();
		const left = place.x - corner.x - (zoom - 1) * originX;
		const top = place.y - corner.y - (zoom - 1) * originY;
		const bottom = top + place.height * zoom + GAP;
		const isAbove = bottom + box.offsetHeight > sheet.offsetHeight - MARGIN;
		const centred = left + (place.width * zoom - box.offsetWidth) / 2;
		box.style.left = `${Math.max(MARGIN, Math.min(sheet.offsetWidth - box.offsetWidth - MARGIN, centred))}px`;
		box.style.top = `${isAbove ? top - GAP - box.offsetHeight : bottom}px`;
		box.toggleAttribute("data-above", isAbove);
	}, [cell, name, text]);

	return (
		<div ref={tip} className="sheet-tip" data-open={target?.isOpen || undefined} aria-hidden="true">
			<strong>{name}</strong>
			<span>{text}</span>
		</div>
	);
};

export default StampTip;
