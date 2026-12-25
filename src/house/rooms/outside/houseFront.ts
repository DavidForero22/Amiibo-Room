import { BoxGeometry, MeshStandardMaterial, PlaneGeometry } from "three";
import { defineObject } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import type { BackOpening } from "../../objects/roomShell";

const THICK = 0.4;
/** On Halloween, what is behind the windows is not a lamp. */
const HAUNTED = [0x70ff80, 0x9050ff];
/** Height of the band between the two floors. */
const BAND = 5.35;

interface FrontWindow {
	/** Its middle: across the front and up. */
	at: readonly [number, number];
	size: readonly [number, number];
	/** Figures that light it, the same that open the room behind. */
	litAt: number;
}

interface HouseFrontOptions {
	siding: number;
	trim: number;
	roof: number;
	hedge: number;
	door: BackOpening;
	windows: readonly FrontWindow[];
}

interface HouseFrontApi {
	areAllLit: () => boolean;
	/** There is a lit window behind that point of the wall. */
	isLitAt: (point: { x: number; y: number }) => boolean;
}

/** The front of the house. Its windows light up as rooms open. */
export const houseFront = defineObject<HouseFrontOptions, HouseFrontApi>((room, _at, { siding, trim, roof, hedge, door, windows }) => {
	const { materials } = room;
	const { left, right, back, height } = room.definition.bounds;
	const boards = materials.paint(64, 256, drawSiding(siding), [1, 1]);
	const wall = new MeshStandardMaterial({ map: boards, roughness: 0.8 });
	const piece = (from: number, to: number, bottom: number, top: number) => {
		const geometry = new BoxGeometry(to - from, top - bottom, THICK);
		// The boards keep their size on every piece
		const { uv } = geometry.attributes;
		for (let i = 0; i < uv.count; i++) uv.setY(i, (bottom + uv.getY(i) * (top - bottom)) / 2.4);
		room.solid(geometry, wall, [(from + to) / 2, (bottom + top) / 2, back - THICK / 2]);
	};
	piece(left, door.left, 0, height);
	piece(door.right, right, 0, height);
	piece(door.left, door.right, door.top, height);

	const paint = materials.matte(trim, { roughness: 0.55 });
	const width = right - left;
	const middle = (left + right) / 2;
	room.decor(materials.box(width + 0.2, 0.26, 0.2, 0.03), paint, [middle, BAND, back + 0.06]);
	for (const x of [left + 0.12, right - 0.12]) {
		room.decor(materials.box(0.36, height, 0.22, 0.03), paint, [x, height / 2, back + 0.06]);
	}

	const tiles = materials.matte(roof, { roughness: 0.7 });
	room.decor(materials.box(width + 1.6, 0.3, 1.9, 0.05), tiles, [middle, height + 0.1, back + 0.2]);
	room.decor(new BoxGeometry(width + 1.8, 0.3, 6), tiles, [middle, height + 1.9, back - 1.6], { rotation: [0.68, 0, 0] });
	room.decor(new BoxGeometry(1.3, 3, 1.3), materials.matte(0x553334), [left + 3.4, height + 3, back - 2.4]);

	const panes = windows.map((window, i) => ({ ...window, power: buildWindow(room, window, paint, room.festivity === "halloween" ? HAUNTED[i % 2] : 0xffffff) }));

	// Either side of the porch
	const leaves = materials.matte(hedge, { roughness: 0.95 });
	for (const x of [-5.8, 5.8]) {
		room.block([4.6, 1, 0.9], leaves, [x, 0.5, back + 0.75], { corner: 0.28 });
		room.block([1.3, 1.35, 1.1], leaves, [x + Math.sign(x) * 1.7, 0.67, back + 0.85], { corner: 0.4 });
	}
	return {
		api: {
			areAllLit: () => panes.every(({ power }) => power.on),
			isLitAt: ({ x, y }) => panes.some(({ at, size, power }) =>
				power.on && Math.abs(x - at[0]) < size[0] / 2 && Math.abs(y - at[1]) < size[1] / 2
			),
		},
	};
});

const buildWindow = (room: LiveRoom, { at: [x, y], size: [width, height], litAt }: FrontWindow, paint: MeshStandardMaterial, tint: number) => {
	const { materials } = room;
	const { back } = room.definition.bounds;
	const inside = materials.paint(128, 128, drawInside);
	const glass = new MeshStandardMaterial({
		color: 0x1b2233, roughness: 0.25, emissive: tint, emissiveMap: inside, emissiveIntensity: 1.15,
	});
	room.decor(new PlaneGeometry(width, height), glass, [x, y, back + 0.03], { castShadow: false });
	const power = room.switchable({ glows: [glass], litAt, afterDark: true });

	const edge = 0.16;
	for (const side of [-1, 1]) {
		room.decor(materials.box(edge, height + edge, 0.14, 0.02), paint, [x + (side * width) / 2, y, back + 0.07]);
	}
	room.decor(materials.box(width + edge, edge, 0.14, 0.02), paint, [x, y + height / 2, back + 0.07]);
	room.decor(materials.box(width + 0.5, edge, 0.34, 0.02), paint, [x, y - height / 2, back + 0.14]);
	room.decor(materials.box(0.08, height, 0.08, 0.02), paint, [x, y, back + 0.05]);
	room.decor(materials.box(width, 0.08, 0.08, 0.02), paint, [x, y + height * 0.12, back + 0.05]);
	return power;
};

/** Overlapping boards, darker under each edge. */
const drawSiding = (color: number) => (context: CanvasRenderingContext2D, width: number, height: number) => {
	context.fillStyle = `#${color.toString(16).padStart(6, "0")}`;
	context.fillRect(0, 0, width, height);
	const board = height / 6;
	for (let y = 0; y < height; y += board) {
		const shade = context.createLinearGradient(0, y, 0, y + board);
		shade.addColorStop(0, "rgba(10,4,8,0.55)");
		shade.addColorStop(0.16, "rgba(10,4,8,0.05)");
		shade.addColorStop(1, "rgba(255,220,190,0.08)");
		context.fillStyle = shade;
		context.fillRect(0, y, width, board);
	}
};

/** A warm room behind its curtains. */
const drawInside = (context: CanvasRenderingContext2D, width: number, height: number) => {
	const light = context.createRadialGradient(width / 2, height * 0.35, 4, width / 2, height * 0.35, width * 0.8);
	light.addColorStop(0, "#ffd890");
	light.addColorStop(1, "#b0602c");
	context.fillStyle = light;
	context.fillRect(0, 0, width, height);
	context.fillStyle = "rgba(120,42,26,0.75)";
	for (const side of [0, 1]) {
		context.beginPath();
		context.moveTo(side * width, 0);
		context.quadraticCurveTo(width * (side ? 0.72 : 0.28), height * 0.45, width * (side ? 0.82 : 0.18), height);
		context.lineTo(side * width, height);
		context.fill();
	}
};
