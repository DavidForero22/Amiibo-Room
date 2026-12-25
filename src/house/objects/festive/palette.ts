import type { Festivity } from "../../engine/festivity";

/** The colours of the house, and the few that each festivity adds. */
export const FESTIVE = {
	red: 0xc8452c,
	mustard: 0xe8a03a,
	teal: 0x1f7a70,
	cream: 0xe6d3ab,
	purple: 0x6d3f8c,
	gold: 0xe0a63a,
	lacquer: 0xb8241a,
	paperRed: 0xd8301c,
	clover: 0x3f9a55,
	pine: 0x24583f,
	ink: 0x17101f,
	wood: 0x5b3a26,
	wire: 0x231a1c,
	snow: 0xf6efe2,
	ghost: 0xdfe9ff,
};

export const PARTY = [FESTIVE.red, FESTIVE.mustard, FESTIVE.teal, FESTIVE.cream, FESTIVE.purple];
export const PASTEL = [0xe9b7b0, 0xa9cdbd, 0xefd08a, 0xc3b2dc, 0xf3e3c8];
export const PINE_LEAVES = [0x24583f, 0x2d6a4b, 0x1c4632];
export const CLOVER_LEAVES = [0x2f7a4a, 0x4d9a58, 0x24604a];
export const SPRING_LEAVES = [0x4d8a4c, 0x6aa060];
export const WARM_BULB = 0xffc268;

interface FestiveColors {
	/** Paper and ribbon of the parcel. */
	wrapping: { paper: number; ribbon: number };
	/** What flies out of it. */
	confetti: readonly number[];
	/** Small lights, in turns. */
	bulbs: readonly number[];
	/** The neon of the bedroom, if it changes. */
	neon?: number;
}

export const FESTIVE_COLORS: Record<Festivity, FestiveColors> = {
	carnival: { wrapping: { paper: FESTIVE.purple, ribbon: FESTIVE.mustard }, confetti: PARTY, bulbs: [WARM_BULB, 0xff6a4a, 0x40c8b0], neon: 0xffb040 },
	lunarNewYear: { wrapping: { paper: FESTIVE.lacquer, ribbon: 0xefbf5a }, confetti: [0xc8291c, FESTIVE.mustard, 0xefbf5a], bulbs: [0xff5a30, WARM_BULB] },
	saintPatrick: { wrapping: { paper: 0x2a7a48, ribbon: FESTIVE.mustard }, confetti: [...CLOVER_LEAVES, FESTIVE.gold], bulbs: [0x58e08a, WARM_BULB], neon: 0x40e080 },
	easter: { wrapping: { paper: 0xe9c7b8, ribbon: 0x6fae9a }, confetti: PASTEL, bulbs: [0xffb0a8, 0xffe0a0, 0xb8a0ff], neon: 0xffa0b0 },
	halloween: { wrapping: { paper: 0x2a1f38, ribbon: 0xe07a1e }, confetti: [0xe07a1e, FESTIVE.purple, 0x2a1f38], bulbs: [0x60ff80, 0xa050e0], neon: 0x60ff80 },
	christmas: { wrapping: { paper: 0xb03426, ribbon: 0xf3e3c8 }, confetti: [FESTIVE.red, FESTIVE.snow, FESTIVE.pine, FESTIVE.gold], bulbs: [WARM_BULB] },
};
