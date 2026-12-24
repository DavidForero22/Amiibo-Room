import { useEffect, useRef } from "react";
import { isOpen, isOutdoors } from "../planQueries";
import { BUILT_ROOMS, type BuiltRoomId } from "../rooms";
import { DRAWER, type Home } from "../state/placements";
import { keepSitting } from "../state/sitting";
import type { useAchievements } from "./useAchievements";
import type { useHouse } from "./useHouse";

type House = Pick<ReturnType<typeof useHouse>, "room" | "visited" | "collected" | "catalogSize" | "placements" | "move">;

const GROWN_UP = 5;
/** From 3:00 to 3:59. */
const SMALL_HOURS = 3;
const MINUTE = 60_000;
const LONG_SITTING = 120 * MINUTE;

const today = () => {
	const now = new Date();
	return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};

/** Achievements of the house as a whole: its rooms, its days and who moves where. */
export const useHouseAchievements = (house: House, achieve: ReturnType<typeof useAchievements>["achieve"]) => {
	const { room, visited, collected, catalogSize, placements, move } = house;
	/** Where the figures of the drawer lived, if they were put in during this visit. */
	const lived = useRef(new Map<string, BuiltRoomId>());

	const openRooms = BUILT_ROOMS.filter((id) => !isOutdoors(id) && isOpen(id, collected, catalogSize)).length;
	const hasSeenAll = BUILT_ROOMS.every((id) => visited.includes(id));
	useEffect(() => {
		if (openRooms >= GROWN_UP) achieve("growingUp");
	}, [openRooms, achieve]);
	useEffect(() => {
		if (hasSeenAll) achieve("houseIsYours");
	}, [hasSeenAll, achieve]);

	useEffect(() => {
		achieve("favouriteCorner", today());
		const lookAtClock = () => {
			if (document.visibilityState !== "visible") return;
			if (new Date().getHours() === SMALL_HOURS) achieve("nightOwl");
			if (keepSitting() >= LONG_SITTING) achieve("twoHoursLater");
		};
		lookAtClock();
		const timer = setInterval(lookAtClock, MINUTE);
		document.addEventListener("visibilitychange", lookAtClock);
		return () => {
			clearInterval(timer);
			document.removeEventListener("visibilitychange", lookAtClock);
		};
	}, [achieve]);

	const moveNoting = (ids: readonly string[], to: Home) => {
		for (const id of ids) {
			const home = placements.roomOf(id) ?? room;
			const from = home === DRAWER ? lived.current.get(id) : home;
			if (to === DRAWER) {
				if (from) lived.current.set(id, from);
			} else if (from && from !== to) achieve("movingDay");
		}
		move(ids, to);
	};

	return {
		move: moveNoting,
		/** The same, for those who go on foot. */
		moveByDoor: (ids: readonly string[], to: Home) => {
			for (const id of ids) {
				achieve("nomad", room, id);
				achieve("nomad", to, id);
			}
			moveNoting(ids, to);
		},
	};
};
