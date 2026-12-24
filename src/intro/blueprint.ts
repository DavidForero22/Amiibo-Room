import { LAST_KNOWN_SIZE, PLAN, ROOM_IDS, type RoomId, type RoomPlan } from "../house/plan";
import { isOpen, isOutdoors, isSecret } from "../house/planQueries";
import { STORAGE_KEYS } from "../storageKeys";
import { van } from "./art";

/** The house cut open, in the same white line as the van. */

const CELL = { width: 130, height: 81 };
/** The top left corner of the first column of the ground floor. */
const ORIGIN = { x: 45, y: 262 };
const GROUND = ORIGIN.y + CELL.height;
/** Where the page comes out from: the house always starts there. */
const START: RoomId = "bedroom";

/** What the drawing takes up without the street, which goes on to both sides. */
export const BLUEPRINT = { width: 610, height: 436 };

interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

const boxOf = (room: RoomId): Box => {
	const { floor, columns } = PLAN[room];
	return {
		x: ORIGIN.x + (columns[0] - 1) * CELL.width,
		y: ORIGIN.y - floor * CELL.height,
		width: (columns[1] - columns[0] + 1) * CELL.width,
		height: CELL.height,
	};
};

export const START_BOX = boxOf(START);

/** What there is in each room, from the top left corner of its box. */
const THINGS: Partial<Record<RoomId, string>> = {
	bedroom: "M54 79V20h34v59M54 40h34M54 60h34M104 79V44M92 44h24l-5-18H97zM12 26l24 12-4 8-24-12zM24 41L14 79M24 41L36 79",
	kitchen: "M16 79V24h26v55M16 44h26M58 79V52h56v27M86 52v27M78 52V42h16v10M66 24h40",
	bathroom: "M16 48h98q0 24-20 24H36q-20 0-20-24zM36 72v7M94 72v7M98 48V24q0-8-8-8t-8 8",
	laundry: "M24 79V34h38v45zM43 48a11 11 0 1 1-.01 0M76 79V34h38v45zM95 48a11 11 0 1 1-.01 0M140 20q50 10 100 0M158 23v26h20V25M204 25v34h22V22",
	livingRoom: "M18 62V48q0-5 5-5h30q5 0 5 5v14M10 56h8v7h40v-7h8v21H10zM76 79V64h44v15M82 64V38h32v26zM87 43h16v15H87zM98 38l-8-14M98 38l8-14",
	arcade: "M26 79V16h32v22l10 10v31zM34 24h16v14H34M96 79V16h32v22l10 10v31zM104 24h16v14h-16M166 79V16h32v22l10 10v31zM174 24h16v14h-16",
	garage: "M40 45a16 16 0 1 1-.01 0M40 55a6 6 0 1 1-.01 0M74 24h42M74 46h42M82 24V14h14v10M98 46V34h12v12M82 79V60h26v19",
	greenhouse: "M28 60h26l-4 19H32zM41 60V34M41 44q-18 0-18-16 18 0 18 16q0-20 18-20 0 20-18 20M78 60h26l-4 19H82zM91 60V26M91 40q-14 0-14-14M91 34q12 0 12-14",
	library: "M22 79V14h86v65M22 36h86M22 58h86M34 36V20M43 36V20M52 36V24M78 58V42M87 58V42M96 58V46M34 79V64M43 79V68",
	darkroom: "M12 22q53 10 106 0M28 25v22h16V26M58 27v22h16V27M88 26v22h16V25M24 79V66h82v13",
	attic: "M92 79V47h34v32zM109 47v10M134 79V57h28v22zM148 57v8M176 79V38h36v41M176 52h36",
};

/** The roof is the space under the ridge, which is not a box. */
const ROOF_MIDDLE = { x: ORIGIN.x + CELL.width * 2, y: 72 };
/** The aerial. */
const ANTENNA = "M0 26V-26M-20-18H20M-14-6H14M-8 6H8";

const readJson = (key: string): unknown => {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null");
	} catch {
		return null;
	}
};

/** Which rooms the person can enter, from what is saved: the application has not arrived. */
const readRooms = () => {
	const collection = readJson(STORAGE_KEYS.collection);
	const figures = Array.isArray(collection) ? collection.length : 0;
	const catalog = (readJson(STORAGE_KEYS.catalog) as { list?: unknown } | null)?.list;
	const saved = readJson(STORAGE_KEYS.houseVisited);
	const visited: unknown[] = Array.isArray(saved) ? saved : [];
	const size = Array.isArray(catalog) ? catalog.length : LAST_KNOWN_SIZE;
	return {
		// Once seen, the roof stays open even if new figures come out
		isOpen: (room: RoomId) => isOpen(room, figures, size) || (room === "roof" && visited.includes(room)),
		isKnown: (room: RoomId) => !isSecret(room) || visited.includes(room),
	};
};

const unknown = (x: number, y: number) => `<text x="${x}" y="${y}">???</text>`;

const drawRoom = (room: RoomId, isRoomOpen: boolean) => {
	const { x, y, width, height } = boxOf(room);
	const things = isRoomOpen ? `<path d="${THINGS[room] ?? ""}"/>` : unknown(width / 2, height / 2 + 13);
	return `<g transform="translate(${x} ${y})"><rect width="${width}" height="${height}" stroke-width="4"/>${things}</g>`;
};

const drawRoof = (isRoofOpen: boolean) => {
	const { x, y } = ROOF_MIDDLE;
	const things = isRoofOpen ? `<path transform="translate(${x} ${y})" d="${ANTENNA}"/>` : unknown(x, y + 18);
	const right = ORIGIN.x + CELL.width * 4;
	const eaves = ORIGIN.y - CELL.height;
	return `<path d="M${ORIGIN.x - 24} ${eaves}L${x} 10 ${right + 24} ${eaves}M${x + 92} 66V24h30v60" stroke-width="4"/>${things}`;
};

/** Rooms still closed show question marks. A secret one stays blank until someone goes in, as in the map. */
export const drawBlueprint = () => {
	const rooms = readRooms();
	const boxes = ROOM_IDS.filter((room) => !isOutdoors(room) && PLAN[room].floor < (PLAN.roof as RoomPlan).floor);
	const right = ORIGIN.x + CELL.width * 4;
	return `
		<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
			<path d="M-4000 ${GROUND}H${ORIGIN.x}M${right} ${GROUND}H4000" stroke-width="4"/>
			${boxes.map((room) => (rooms.isKnown(room) ? drawRoom(room, rooms.isOpen(room)) : "")).join("")}
			<rect x="${ORIGIN.x}" y="${boxOf(START).y}" width="${CELL.width * 4}" height="${CELL.height * 3}" stroke-width="4"/>
			${drawRoof(rooms.isOpen("roof"))}
			<g transform="translate(${right + 85} ${GROUND - 14}) scale(.78)">${van}</g>
			<path d="M${right + 150} 12a30 30 0 1 0 34 40a26 26 0 0 1-34-40z"/>
		</g>
		<g fill="#fff"><circle cx="-105" cy="50" r="3"/><circle cx="-20" cy="-8" r="2.5"/><circle cx="-165" cy="150" r="2.5"/><circle cx="${right + 32}" cy="2" r="2.5"/><circle cx="${right + 245}" cy="130" r="3"/><circle cx="150" cy="-16" r="2.5"/></g>`;
};
