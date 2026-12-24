import type { RoomId } from "../plan";

export type Rarity = "bronze" | "silver" | "gold" | "platinum";

export interface Achievement {
	rarity: Rarity;
	/** Times it has to happen, or different things to do, before it is won. */
	goal: number;
}

const bronze = (goal = 1): Achievement => ({ rarity: "bronze", goal });
const silver = (goal = 1): Achievement => ({ rarity: "silver", goal });
const gold = (goal = 1): Achievement => ({ rarity: "gold", goal });

/**
 * Every achievement, by the place that hints at it. Their texts are in the
 * translation files, and docs/logros.md explains them. What wins each one is
 * where it happens: in the object, in the `achievements.ts` of its room or, if
 * it can happen anywhere, in `everywhere.ts`.
 */
export const CATALOGUE = {
	house: {
		firstContact: bronze(),
		pyramid: gold(),
		nothingHappened: bronze(),
		movingDay: bronze(),
		nomad: silver(5),
		fullHouse: silver(),
		bigFamily: silver(),
		mirrorMirror: silver(),
		electrician: silver(50),
		letThereBeLight: gold(13),
		knockKnock: bronze(),
		growingUp: bronze(),
		houseIsYours: gold(),
		favouriteCorner: silver(7),
		nightOwl: silver(),
		twoHoursLater: silver(),
		toyPlatinum: { rarity: "platinum", goal: 1 },
	},
	outside: {
		urgentMail: bronze(),
		sawTheVan: silver(),
		regularCustomer: silver(50),
		flagUp: bronze(),
		firstShot: silver(),
		everyoneHome: silver(),
		notOutside: bronze(),
	},
	bedroom: {
		cushionFort: silver(),
		pyjamaParty: silver(),
		astronomer: silver(3),
		lostConstellation: silver(),
		wholeSky: gold(),
	},
	kitchen: {
		surpriseBreakfast: bronze(),
		fullBreakfast: silver(),
		rainOfBread: silver(20),
		astronaut: gold(3),
		coldHead: bronze(),
		iceAge: silver(),
		spinningPlate: bronze(),
		ding: bronze(10),
		steamHurricane: silver(),
		waterLeak: bronze(2),
		headChef: silver(),
	},
	bathroom: {
		duckAfloat: bronze(),
		jacuzzi: silver(),
		driftingBoat: gold(),
		brave: bronze(),
		paperAtHand: gold(),
		sauna: silver(),
		onYourRight: gold(),
	},
	laundry: {
		delicateCycle: bronze(),
		laundryDuet: silver(),
		threePointer: silver(),
		hideout: bronze(),
		perfectPressing: bronze(),
	},
	livingRoom: {
		waltz: bronze(),
		musicLover: silver(3),
		humanRecord: bronze(),
		danceFloor: silver(),
		springs: silver(),
		hearthWarmth: bronze(),
		tooClose: silver(),
		movieNight: silver(4),
		unknownSignal: gold(),
	},
	arcade: {
		firstToken: bronze(),
		hopper: bronze(),
		rooftopKing: gold(),
		goliath: gold(),
		outOfService: bronze(10),
		goal: bronze(5),
		humanGoalkeeper: bronze(),
		fullJukebox: bronze(3),
		soundtrack: silver(),
	},
	garage: {
		ejectorSeat: silver(),
		moonlight: silver(),
		fineTuning: silver(3),
		backOnThePile: silver(),
		pendulum: gold(),
	},
	greenhouse: {
		spring: bronze(),
		constantGardener: silver(5),
		livingLights: bronze(),
		flyingPot: gold(),
		livelyForest: silver(),
	},
	library: {
		aroundTheWorld: bronze(),
		bookworm: bronze(10),
		readingRoom: silver(),
		knowledge: silver(),
	},
	darkroom: {
		secretPassage: silver(),
		firstPhoto: bronze(),
		familyAlbum: silver(),
		favouritePortrait: silver(),
		backlight: bronze(),
	},
	attic: {
		whatsInside: bronze(),
		hoarder: silver(30),
		ballerina: bronze(),
		stationMaster: gold(),
		levelCrossing: silver(),
		upstairsNeighbour: bronze(3),
	},
	roof: {
		summit: gold(),
		grandFinale: silver(10),
		distantSignal: bronze(),
		rooftopParty: gold(),
		winglessBird: bronze(),
	},
} as const satisfies Record<"house" | RoomId, Record<string, Achievement>>;

/** Where an achievement is won. "house" is anywhere. */
export type Place = keyof typeof CATALOGUE;

export type AchievementId = { [P in Place]: keyof (typeof CATALOGUE)[P] }[Place];

export const PLACES = Object.keys(CATALOGUE) as Place[];

export const placeOf = (id: AchievementId) => PLACES.find((place) => id in CATALOGUE[place])!;

export const ACHIEVEMENTS = Object.assign({}, ...Object.values(CATALOGUE)) as Record<AchievementId, Achievement>;

/** Won with all the others. */
export const LAST_ONE = "toyPlatinum" satisfies AchievementId;

/** In the order of their numbers. */
export const ACHIEVEMENT_IDS: readonly AchievementId[] = [
	...(Object.keys(ACHIEVEMENTS) as AchievementId[]).filter((id) => id !== LAST_ONE), LAST_ONE,
];

/** How many there will be. The last one already has the last number, and the free ones wait before it. */
export const TOTAL = 100;

export const numberOf = (id: AchievementId) => (id === LAST_ONE ? TOTAL : ACHIEVEMENT_IDS.indexOf(id) + 1);

export const FREE_NUMBERS = Array.from({ length: TOTAL - ACHIEVEMENT_IDS.length }, (_, i) => ACHIEVEMENT_IDS.length + i);

/**
 * Something that counts for an achievement has happened. Without a `step`,
 * every time counts; with it, only different ones do, such as each of the songs.
 */
export type Achieve = (id: AchievementId, step?: string) => void;
