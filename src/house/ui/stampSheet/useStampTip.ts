import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Time over a stamp before it says what it is, and when another one has just done so. */
const WAIT_MS = 420;
const NEXT_WAIT_MS = 120;
/** For how long after closing it still counts as "just now". */
const RECENT_MS = 250;

export interface TipTarget {
	cell: HTMLElement;
	number: number;
	isOpen: boolean;
}

/** Which stamp is being told about. */
export const useStampTip = () => {
	const [target, setTarget] = useState<TipTarget | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const over = useRef<Element | null>(null);
	const closedAt = useRef(-Infinity);
	const isOpen = useRef(false);

	const hide = useCallback(() => {
		clearTimeout(timer.current);
		over.current = null;
		if (!isOpen.current) return;
		isOpen.current = false;
		closedAt.current = performance.now();
		setTarget((now) => now && { ...now, isOpen: false });
	}, []);

	/** `at` is what is under the pointer, or has the focus. */
	const show = useCallback((at: EventTarget) => {
		const cell = at instanceof Element ? at.closest<HTMLElement>(".sheet-cell") : null;
		if (cell && cell === over.current) return;
		hide();
		if (!cell) return;
		over.current = cell;
		timer.current = setTimeout(() => {
			isOpen.current = true;
			setTarget({ cell, number: Number(cell.dataset.number), isOpen: true });
		}, performance.now() - closedAt.current < RECENT_MS ? NEXT_WAIT_MS : WAIT_MS);
	}, [hide]);

	useEffect(() => () => clearTimeout(timer.current), []);

	return useMemo(() => ({ target, show, hide }), [target, show, hide]);
};
