import { useCallback, useMemo, useState } from "react";
import type { Amiibo } from "../../context/AmiiboContext";
import type { Figure } from "../engine/figures/figure";
import { LAST_KNOWN_SIZE } from "../plan";
import { figuresToOpen, isOpen, isOutdoors, isSecret } from "../planQueries";
import { BUILT_ROOMS, type BuiltRoomId } from "../rooms";
import { collectionFigures, figuresForRoom } from "../state/figures";
import { passagesOf } from "../state/passages";
import { Placements, type Home } from "../state/placements";
import { readVisited, saveVisited } from "../state/visited";

const START: BuiltRoomId = "bedroom";
/** These never look new. */
const ALWAYS_OPEN = BUILT_ROOMS.filter((id) => figuresToOpen(id) === 0);

/**
 * Where everything is: the current room, its figures and its doors.
 * `catalog` is how many figures there are. `samples` are test figures, which count like the rest but are never saved.
 */
export const useHouse = (collection: readonly Amiibo[], samples: readonly Figure[], catalog = LAST_KNOWN_SIZE) => {
	const [placements] = useState(() => {
		const read = new Placements();
		// The order in which rooms open may have changed since the last visit. Whoever has figures on the roof had it open
		read.vacate((id) => !isOpen(id, collection.length, figuresToOpen("attic")));
		return read;
	});
	const [room, setRoom] = useState<BuiltRoomId>(START);
	/** The last room under a roof, where new figures go to live. */
	const [home, setHome] = useState<BuiltRoomId>(START);
	const [visited, setVisited] = useState<readonly BuiltRoomId[]>(() => [...new Set([...ALWAYS_OPEN, ...readVisited()])]);
	/** Goes up when a figure changes rooms, because `placements` is not React state. */
	const [moves, setMoves] = useState(0);

	const owned = useMemo(() => collectionFigures(collection), [collection]);
	const ownedIds = useMemo(() => new Set(owned.map(({ id }) => id)), [owned]);
	const all = useMemo(
		() => [...owned, ...samples.filter(({ id }) => !ownedIds.has(id))],
		[owned, ownedIds, samples]
	);
	const isSaved = useCallback((id: string) => ownedIds.has(id), [ownedIds]);

	const spaceIn = useCallback(
		(id: BuiltRoomId) => placements.spaceIn(id, (figure) => all.some(({ id }) => id === figure)),
		[all, placements]
	);
	const isFull = useCallback((id: BuiltRoomId) => spaceIn(id) === 0, [spaceIn]);

	// Once seen, the roof stays open even if new figures come out
	const catalogSize = visited.includes("roof") ? figuresToOpen("attic") : catalog;

	const { figures, inDrawer, passages } = useMemo(() => {
		void moves;
		return {
			figures: isOutdoors(room) ? [] : figuresForRoom(all, room, placements),
			inDrawer: placements.inDrawer.flatMap((id) => all.find((figure) => figure.id === id) ?? []),
			passages: passagesOf(room, { figures: all.length, catalogSize, visited, isFull }),
		};
	}, [all, room, catalogSize, visited, placements, isFull, moves]);

	const enter = useCallback(
		(to: BuiltRoomId) => {
			setRoom(to);
			if (!isOutdoors(to)) setHome(to);
			if (visited.includes(to)) return;
			const now = [...visited, to];
			setVisited(now);
			// Rooms opened with test figures are not remembered
			saveVisited(now.filter((id) => isOpen(id, owned.length, catalogSize)));
		},
		[visited, owned.length, catalogSize]
	);

	/** Moves figures to another room or to the drawer. */
	const move = useCallback(
		(ids: readonly string[], to: Home) => {
			ids.forEach((id) => placements.send(id, to));
			placements.save(isSaved);
			setMoves((n) => n + 1);
		},
		[placements, isSaved]
	);

	/** Where a new figure will live. Nothing if there is no room left in the whole house. */
	const roomForNew = () =>
		[home, ...BUILT_ROOMS].find(
			(id) => !isOutdoors(id) && isOpen(id, all.length, catalogSize) && !isFull(id) && (!isSecret(id) || visited.includes(id))
		);

	return {
		room, enter, roomForNew, visited, catalogSize, collected: all.length, placements, isSaved, all, figures, inDrawer, passages, move, spaceIn,
	};
};
