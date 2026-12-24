import { useTranslation } from "react-i18next";
import { IoClose, IoLockClosed, IoMapOutline } from "react-icons/io5";
import FigureImage from "../../modules/FigureImage";
import type { Figure } from "../engine/figures/figure";
import { DOORSTEP, PLAN, ROOM_IDS, type RoomId } from "../plan";
import { figuresToOpen, isOpen as isRoomOpen, isSecret, nextToOpen } from "../planQueries";
import { BUILT_ROOMS, isBuilt, type BuiltRoomId } from "../rooms";
import { photoOf } from "./roomPhotos";
import type { DropTarget } from "./useCarrying";
import { useKeyName } from "./useSingleKeys";

interface Props {
	isOpen: boolean;
	onToggle: () => void;
	room: BuiltRoomId;
	/** Figures in the whole house. */
	collected: number;
	catalogSize: number;
	visited: readonly BuiltRoomId[];
	/** Who lives in each room. */
	livingIn: (room: BuiltRoomId) => readonly Figure[];
	/** There is a parcel at the door: a red mark says so. */
	hasParcel: boolean;
	/** What a carried figure is over, if there is one. */
	over: DropTarget | null;
	canTake: (room: BuiltRoomId) => boolean;
	onGo: (room: BuiltRoomId) => void;
}

/** More would not be told apart. */
const MAX_FACES = 5;
const FLOORS = ROOM_IDS.map((id) => PLAN[id].floor);
const TOP_FLOOR = Math.max(...FLOORS);
const FLOOR_COUNT = TOP_FLOOR - Math.min(...FLOORS) + 1;
const COLUMN_COUNT = Math.max(...ROOM_IDS.map((id) => PLAN[id].columns[1]));
/** From the roof down and from left to right, which is also the order of the keyboard. */
const CELLS = [...ROOM_IDS].sort(
	(a, b) => PLAN[b].floor - PLAN[a].floor || PLAN[a].columns[0] - PLAN[b].columns[0]
);

const placeOf = (id: RoomId): React.CSSProperties => {
	const { floor, columns } = PLAN[id];
	return { gridRow: TOP_FLOOR - floor + 1, gridColumn: `${columns[0]} / ${columns[1] + 1}` };
};

/** The middle of a room in the plan, to come out of it when unfolding. */
const middleOf = (id: RoomId) => {
	const { floor, columns } = PLAN[id];
	const x = (columns[0] + columns[1] - 1) / 2 / COLUMN_COUNT;
	const y = (TOP_FLOOR - floor + 0.5) / FLOOR_COUNT;
	return `${x * 100}% ${y * 100}%`;
};

/** The whole house cut open: where you are, who lives where, what is open and what opens next. */
const Minimap: React.FC<Props> = ({ isOpen, onToggle, room, collected, catalogSize, visited, livingIn, hasParcel, over, canTake, onGo }) => {
	const { t } = useTranslation();
	const keyName = useKeyName();
	const next = nextToOpen(BUILT_ROOMS, collected, catalogSize);

	const describe = (id: BuiltRoomId) => {
		// It begins with what is seen, without its hyphens, for those who say it out loud
		const name = t(`house.${id}.short`).replaceAll("\u00AD", "");
		if (id === room) return t("house.map.here", { name });
		if (id === next) return t("house.map.next", { name, count: figuresToOpen(id, catalogSize) });
		if (!isRoomOpen(id, collected, catalogSize)) return t("house.map.closed", { name });
		return visited.includes(id) ? name : t("house.map.new", { name });
	};

	const renderCell = (id: RoomId) => {
		if (!isBuilt(id) || (isSecret(id) && !visited.includes(id))) {
			return <span key={id} className="house-map-cell" style={placeOf(id)} aria-hidden="true" />;
		}
		const isClosed = !isRoomOpen(id, collected, catalogSize);
		const state = id === room ? "here" : isClosed ? "closed" : visited.includes(id) ? "open" : "new";
		const photo = isClosed ? undefined : photoOf(id);
		const faces = isOpen && !isClosed ? livingIn(id) : [];
		const isParcelHere = hasParcel && id === DOORSTEP;
		return (
			<button
				key={id}
				type="button"
				className="house-map-cell"
				style={{ ...placeOf(id), "--photo": photo && `url("${photo}")` } as React.CSSProperties}
				data-room={id}
				data-state={state}
				data-next={id === next || undefined}
				data-drop={id}
				data-over={over === id ? (canTake(id) ? "yes" : "no") : undefined}
				aria-current={id === room ? "location" : undefined}
				aria-disabled={isClosed || undefined}
				// The keyboard only stops where one can go
				tabIndex={isClosed ? -1 : undefined}
				onClick={() => {
					if (isClosed) return;
					onToggle();
					if (id !== room) onGo(id);
				}}
			>
				<span className="visually-hidden">{isParcelHere ? `${describe(id)}: ${t("house.map.parcel")}` : describe(id)}</span>
				{isClosed && <IoLockClosed aria-hidden="true" />}
				<span className="house-map-name" aria-hidden="true">{t(`house.${id}.short`)}</span>
				{id === next && <span className="house-map-next" aria-hidden="true">{t("house.map.opensAt", { count: figuresToOpen(id, catalogSize) })}</span>}
				{faces.length > 0 && (
					<span className="house-map-faces" aria-hidden="true">
						{faces.slice(0, MAX_FACES).map((figure) => (
							<FigureImage key={figure.id} amiibo={figure} alt="" loading="eager" />
						))}
						{faces.length > MAX_FACES && <b>{`+${faces.length - MAX_FACES}`}</b>}
					</span>
				)}
				{isParcelHere && <ParcelMark />}
			</button>
		);
	};

	return (
		<>
			<button
				type="button"
				className="house-map-toggle"
				data-drop="mapButton"
				data-over={over === "mapButton" || undefined}
				aria-expanded={isOpen}
				aria-controls="house-map"
				aria-keyshortcuts={keyName("Alt M") ?? "Alt"}
				onClick={onToggle}
			>
				{isOpen ? <IoClose aria-hidden="true" /> : <IoMapOutline aria-hidden="true" />}
				<span className="house-map-word" aria-hidden="true">{t(isOpen ? "house.map.close" : "house.map.short")}</span>
				<span className="visually-hidden">{t(isOpen ? "house.map.closeMap" : "house.map.title")}{hasParcel && `: ${t("house.map.parcel")}`}</span>
				<kbd aria-hidden="true">{isOpen ? "Esc" : "Alt"}</kbd>
				{hasParcel && !isOpen && <ParcelMark />}
			</button>
			<nav
				id="house-map"
				className="house-map"
				data-open={isOpen || undefined}
				data-drop="map"
				aria-label={t("house.map.title")}
				onClick={({ target, currentTarget }) => target === currentTarget && onToggle()}
			>
				<div className="house-map-plan" style={{ transformOrigin: middleOf(room) }}>
					{CELLS.map(renderCell)}
				</div>
			</nav>
		</>
	);
};

/** Bright red speech bubble. What it means is in the name of the button. */
const ParcelMark = () => (
	<span className="house-map-mark" aria-hidden="true">
		!
	</span>
);

export default Minimap;
