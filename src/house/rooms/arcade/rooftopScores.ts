import type { GameScore } from "../../engine/input/game";

/** The best of them all, and quite a feat to beat. */
export const TOP_POINTS = 2000;

/** Those who were here before. They never play again: theirs are the marks to beat, from the first try to more than three minutes without a mistake. */
const RIVALS: readonly GameScore[] = [
	{ name: "house.arcade.game.rivals.david", points: TOP_POINTS },
	{ name: "house.arcade.game.rivals.martian", points: 1000 },
	{ name: "house.arcade.game.rivals.courier", points: 600 },
	{ name: "house.arcade.game.rivals.captain", points: 350 },
	{ name: "house.arcade.game.rivals.cat", points: 200 },
	{ name: "house.arcade.game.rivals.lady", points: 100 },
	{ name: "house.arcade.game.rivals.pigeon", points: 40 },
];

/** The table of records, with those of whoever is playing in their place. */
export const rankScores = (records: readonly number[], latest?: number): readonly GameScore[] =>
	[...records.map((points) => ({ points, isLatest: points === latest })), ...RIVALS].sort((a, b) => b.points - a.points);
