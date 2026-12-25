/** What the house can be dressed up for. A room only knows which one it is, not when. */
export const FESTIVITIES = ["lunarNewYear", "carnival", "saintPatrick", "easter", "halloween", "christmas"] as const;
export type Festivity = (typeof FESTIVITIES)[number];
