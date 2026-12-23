import { useTranslation } from "react-i18next";
import type { Achieve } from "../achievements/catalogue";
import type { Figure } from "../engine/figures/figure";
import type { HouseEngine } from "../engine/HouseEngine";
import { isOpen, isOutdoors } from "../planQueries";
import type { BuiltRoomId } from "../rooms";
import { DRAWER, type Home } from "../state/placements";
import type { useHouse } from "./useHouse";

type House = Pick<
	ReturnType<typeof useHouse>,
	"room" | "collected" | "catalogSize" | "placements" | "inDrawer" | "spaceIn" | "move"
>;

/** Takes figures from room to room and in and out of the drawer, saying what happens. */
export const useMoving = (
	house: House, engine: HouseEngine | null, announce: (text: string) => void, achieve: Achieve
) => {
	const { t } = useTranslation();
	const { room, collected, catalogSize, placements, inDrawer, spaceIn, move } = house;

	/** Why nobody else can live there, if so. */
	const refusalOf = (to: BuiltRoomId) => {
		const name = t(`house.${to}.name`);
		if (isOutdoors(to)) return t("house.say.outdoors");
		if (!isOpen(to, collected, catalogSize)) return t("house.say.stillClosed", { room: name });
		return spaceIn(to) ? null : t("house.say.full", { room: name });
	};

	/** Moves a figure of this room or of the drawer. `at` is where it was let go, if it was over this room. */
	const place = (figure: Figure, to: Home, at?: { x: number; y: number }) => {
		if (!engine || engine.isBusy) return;
		const { id, name } = figure;
		const from = placements.roomOf(id) === DRAWER ? DRAWER : room;
		if (from === to) return;
		if (to === DRAWER) {
			engine.takeOut(id);
			move([id], DRAWER);
			return announce(t("house.say.kept", { name }));
		}
		const refusal = refusalOf(to);
		if (isOutdoors(to)) achieve("notOutside");
		if (refusal) return announce(refusal);
		if (to !== room) engine.takeOut(id);
		else if (at) engine.bringIn(figure, at.x, at.y).catch(console.error);
		move([id], to);
		announce(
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
		move(leaving, room);
		const left = inDrawer.length - leaving.length;
		announce(left ? t("house.say.someOut", { count: left }) : t("house.say.allOut"));
	};

	return { place, takeAllOut, canTake: (to: BuiltRoomId) => refusalOf(to) === null };
};
