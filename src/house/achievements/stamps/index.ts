import type { AchievementId, Place } from "../catalogue";
import { arcade } from "./arcade";
import { attic } from "./attic";
import { bathroom } from "./bathroom";
import { bedroom } from "./bedroom";
import { darkroom } from "./darkroom";
import { garage } from "./garage";
import { greenhouse } from "./greenhouse";
import { house } from "./house";
import type { Ink } from "./ink";
import { kitchen } from "./kitchen";
import { laundry } from "./laundry";
import { library } from "./library";
import { livingRoom } from "./livingRoom";
import { outside } from "./outside";
import { roof } from "./roof";

/** The drawing on the stamp of each achievement, on a paper of 100 × 112. */
export const DRAWINGS: Record<AchievementId, string> = {
	...house, ...outside, ...bedroom, ...kitchen, ...bathroom, ...laundry, ...livingRoom, ...arcade, ...garage, ...greenhouse, ...library, ...darkroom,
	...attic, ...roof,
};

const PAPER = "#f7e9cb";

/** The four inks of each room: all of its stamps are printed with them. */
export const INKS: Record<Place, Record<Ink, string>> = {
	house: { k: "#2b1a28", p: PAPER, a: "#df4b2c", b: "#f3b233" },
	outside: { k: "#14213d", p: PAPER, a: "#2f77a8", b: "#f2a93b" },
	bedroom: { k: "#231a40", p: PAPER, a: "#7a4fb0", b: "#f7ab3c" },
	kitchen: { k: "#1b2e26", p: PAPER, a: "#3f8a5f", b: "#f08a3e" },
	bathroom: { k: "#12343d", p: PAPER, a: "#3aa39d", b: "#f8c53a" },
	laundry: { k: "#1b2850", p: PAPER, a: "#4c7dcc", b: "#f19a94" },
	livingRoom: { k: "#351516", p: PAPER, a: "#cb3b27", b: "#f3a52a" },
	arcade: { k: "#1e103c", p: PAPER, a: "#d4387f", b: "#3cc2c4" },
	garage: { k: "#20282d", p: PAPER, a: "#5c8292", b: "#f1c02e" },
	greenhouse: { k: "#17321f", p: PAPER, a: "#5a9b3f", b: "#f0959f" },
	library: { k: "#2c1b13", p: PAPER, a: "#2f6d5a", b: "#d9973b" },
	darkroom: { k: "#210b0d", p: PAPER, a: "#c4242a", b: "#f0906c" },
	attic: { k: "#2b2118", p: PAPER, a: "#b0673a", b: "#74b0a0" },
	roof: { k: "#101a47", p: PAPER, a: "#3f5fbe", b: "#ffd04d" },
};
