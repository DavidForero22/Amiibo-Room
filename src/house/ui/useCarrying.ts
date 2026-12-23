import { useCallback, useEffect, useRef, useState } from "react";
import type { Figure } from "../engine/figures/figure";
import type { Carry } from "../engine/HouseEngine";
import type { BuiltRoomId } from "../rooms";
import { DRAWER } from "../state/placements";
import type { PanelControls } from "./usePanels";

/** What can be under a carried figure, written in the page as `data-drop`. Over the room, nothing. */
export type DropTarget = BuiltRoomId | typeof DRAWER | "map" | "mapButton";

/** Stopping over the map button for this long unfolds the map. */
const SPRING_MS = 250;

const targetAt = ({ x, y }: Carry) =>
	(document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null) as DropTarget | null;

/** Follows a figure carried over the page, from the room or from the drawer. */
export const useCarrying = ({ spring, relax }: PanelControls) => {
	const [carried, setCarried] = useState<Figure | null>(null);
	const [over, setOver] = useState<DropTarget | null>(null);
	/** Its picture, which moves without rendering. */
	const picture = useRef<HTMLDivElement>(null);
	const current = useRef<{ figure: Figure | null; over: DropTarget | null }>({ figure: null, over: null });
	const springing = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => () => clearTimeout(springing.current), []);

	const carry = useCallback(
		(carry: Carry | null) => {
			const now = current.current;
			if (!carry) {
				if (!now.figure) return;
				clearTimeout(springing.current);
				current.current = { figure: null, over: null };
				setCarried(null);
				setOver(null);
				return relax();
			}
			picture.current?.style.setProperty("translate", `${carry.x}px ${carry.y}px`);
			if (carry.figure !== now.figure) {
				now.figure = carry.figure;
				setCarried(carry.figure);
				spring("drawer");
			}
			const target = targetAt(carry);
			if (target === now.over) return;
			now.over = target;
			setOver(target);
			clearTimeout(springing.current);
			if (target === "mapButton") springing.current = setTimeout(() => spring("map"), SPRING_MS);
		},
		[spring, relax]
	);

	return { carried, over, picture, carry, targetAt };
};
