import type { LiveRoom } from "../engine/LiveRoom";
import { distanceOnFloor, isOnTopOf, tallestPile } from "./scene";

/** Less than this is letting go, not throwing. */
const FAR_AWAY = 4;
const NEXT_TO = 1;

/** Watches a room for what can happen in any of them. */
export const watchRoom = (room: LiveRoom) => {
	const { achieve } = room;
	room.onLanding(({ item, by, from, isLost }) => {
		if (by !== "hand" || isLost || !item.figure || !item.isUpright) return;
		if (distanceOnFloor(from, item.position) >= FAR_AWAY) achieve("perfectLanding");
	});

	room.every(0.3, () => {
		const { figures } = room;
		if (figures.length >= 30) achieve("fullHouse");
		if (room.lamps.length && room.lamps.every((lamp) => lamp.on)) achieve("letThereBeLight", room.definition.title);

		const sagas = new Map<string, number>();
		for (const { figure } of figures) sagas.set(figure!.series, (sagas.get(figure!.series) ?? 0) + 1);
		if (Math.max(0, ...sagas.values()) >= 10) achieve("bigFamily");

		const resting = figures.filter((figure) => figure.isResting);
		const standing = resting.filter((figure) => figure.isUpright);
		if (standing.some((one) => standing.some((other) => isOnTopOf(room, one, other)))) achieve("houseOfCards");
		if (tallestPile(room, standing) >= 3) achieve("pyramid");
		const isTwin = standing.some((one, i) => standing.slice(i + 1).some((other) =>
			(one.wasCarried || other.wasCarried) && one.figure!.character === other.figure!.character &&
			Math.abs(one.position.y - other.position.y) < 0.2 && distanceOnFloor(one.position, other.position) < NEXT_TO
		));
		if (isTwin) achieve("mirrorMirror");
	});
};
