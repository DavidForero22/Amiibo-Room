import type { LiveRoom } from "../engine/LiveRoom";
import { distanceOnFloor, tallestPile } from "./scene";

const NEXT_TO = 1;

/** Watches a room for what can happen in any of them. */
export const watchRoom = (room: LiveRoom) => {
	const { achieve } = room;
	room.every(0.3, () => {
		const { figures } = room;
		if (figures.length >= 30) achieve("fullHouse");
		if (room.lamps.length && room.lamps.every((lamp) => lamp.on)) achieve("letThereBeLight", room.definition.title);

		// Without strangers: some series are so big that ten of them meet by chance
		const [first] = figures;
		if (figures.length >= 10 && figures.every(({ figure }) => figure!.series === first.figure!.series)) achieve("bigFamily");

		const resting = figures.filter((figure) => figure.isResting);
		const standing = resting.filter((figure) => figure.isUpright);
		if (tallestPile(room, standing) >= 4) achieve("pyramid");
		const isTwin = standing.some((one, i) => standing.slice(i + 1).some((other) =>
			(one.wasCarried || other.wasCarried) && one.figure!.character === other.figure!.character &&
			Math.abs(one.position.y - other.position.y) < 0.2 && distanceOnFloor(one.position, other.position) < NEXT_TO
		));
		if (isTwin) achieve("mirrorMirror");
	});
};
