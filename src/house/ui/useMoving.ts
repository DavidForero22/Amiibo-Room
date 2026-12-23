import { useCallback, useRef, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import type { Achieve } from "../achievements/catalogue";
import type { Figure } from "../engine/figures/figure";
import type { HouseEngine } from "../engine/HouseEngine";
import { isOpen, isOutdoors } from "../planQueries";
import type { BuiltRoomId } from "../rooms";
import { DRAWER, type Home } from "../state/placements";
import { mouthOf, type Point } from "./drawerMotion";
import type { useHouse } from "./useHouse";
import type { PanelControls } from "./usePanels";

interface Moving {
	house: Pick<
		ReturnType<typeof useHouse>,
		"room" | "collected" | "catalogSize" | "placements" | "inDrawer" | "spaceIn" | "move"
	>;
	engine: HouseEngine | null;
	panels: PanelControls;
	drawer: RefObject<HTMLElement | null>;
	/** Says something that has to be known. */
	announce: (text: string) => void;
	/** Says something that can already be seen. */
	confirm: (text: string) => void;
	achieve: Achieve;
}

/** If it was closed, the drawer stays open this long for a figure to fly in. */
const SWALLOW_MS = 1300;

/** Takes figures from room to room and in and out of the drawer, saying what happens. */
export const useMoving = ({ house, engine, panels, drawer, announce, confirm, achieve }: Moving) => {
	const { t } = useTranslation();
	const { room, collected, catalogSize, placements, inDrawer, spaceIn, move } = house;
	/** Where the figures dragged to the drawer were let go. */
	const drops = useRef(new Map<string, Point>());

	/** Why nobody else can live there, if so. */
	const refusalOf = (to: BuiltRoomId) => {
		const name = t(`house.${to}.name`);
		if (isOutdoors(to)) return t("house.say.outdoors");
		if (!isOpen(to, collected, catalogSize)) return t("house.say.stillClosed", { room: name });
		return spaceIn(to) ? null : t("house.say.full", { room: name });
	};

	/** Puts a figure of this room in the drawer. It flies there, unless it was carried. */
	const keep = ({ id, name }: Figure, at?: Point) => {
		if (at) {
			drops.current.set(id, at);
			engine!.takeOut(id);
		} else {
			drops.current.delete(id);
			void engine!.putAway(id, mouthOf(drawer.current!));
			panels.spring("drawer");
			panels.relax(SWALLOW_MS);
		}
		move([id], DRAWER);
		confirm(t("house.say.kept", { name }));
	};

	/** Moves a figure of this room or of the drawer. `at` is where it was let go, if it was over its new home. */
	const place = (figure: Figure, to: Home, at?: Point) => {
		if (!engine || engine.isBusy) return;
		const { id, name } = figure;
		const from = placements.roomOf(id) === DRAWER ? DRAWER : room;
		if (from === to) return;
		if (to === DRAWER) return keep(figure, at);
		const refusal = refusalOf(to);
		if (isOutdoors(to)) achieve("notOutside");
		if (refusal) return announce(refusal);
		if (to !== room) engine.takeOut(id);
		else if (at) engine.bringIn(figure, at.x, at.y).catch(console.error);
		else engine.expectFrom(id, mouthOf(drawer.current!, id));
		move([id], to);
		confirm(
			to === room
				? t("house.say.movedIn", { name, room: t(`house.${to}.name`) })
				: t("house.say.sent", { name, to: t(`house.${to}.to`) })
		);
	};

	/** Takes out of the drawer as many as fit in this room. */
	const takeAllOut = () => {
		if (!engine || engine.isBusy) return;
		const refusal = refusalOf(room);
		if (isOutdoors(room)) achieve("notOutside");
		if (refusal) return announce(refusal);
		const leaving = inDrawer.slice(0, spaceIn(room)).map(({ id }) => id);
		leaving.forEach((id) => engine.expectFrom(id, mouthOf(drawer.current!, id)));
		move(leaving, room);
		const left = inDrawer.length - leaving.length;
		if (left) announce(t("house.say.someOut", { count: left }));
		else confirm(t("house.say.allOut"));
	};

	return {
		place,
		takeAllOut,
		canTake: (to: BuiltRoomId) => refusalOf(to) === null,
		dropPointOf: useCallback((id: string) => drops.current.get(id), []),
	};
};
