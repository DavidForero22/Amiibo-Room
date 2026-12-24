import { bridge } from "./bridge";
import { duck } from "./duck";
import { duel } from "./duel";
import { workout } from "./workout";

export type { Film } from "./film";
export { RATE } from "./orchestra";
export { soundtrackOf } from "./soundtrack";

/** One for each tape. */
export const FILMS = [duck, duel, workout, bridge] as const;
