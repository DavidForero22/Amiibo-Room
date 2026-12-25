/**
 * Every localStorage key the app uses. localStorage is shared by everything
 * served from the same origin (e.g. other projects on localhost:5173), so each
 * key carries the app name plus a random id that belongs to this project only.
 *
 * index.html reads the motion and introSeen keys before the bundle loads
 * and repeats them as literals: change both together.
 */
const NAMESPACE = "amiibo-room:7b8ce5f9";

export const STORAGE_KEYS = {
	collection: `${NAMESPACE}:collection`,
	/** A collection that could not be read, as it was. */
	damagedCollection: `${NAMESPACE}:damaged-collection`,
	catalog: `${NAMESPACE}:catalog`,
	lastUnlockTime: `${NAMESPACE}:last-unlock-time`,
	pendingGift: `${NAMESPACE}:pending-gift`,
	notificationSent: `${NAMESPACE}:notification-sent`,
	motion: `${NAMESPACE}:motion`,
	language: `${NAMESPACE}:language`,
	housePlacements: `${NAMESPACE}:house-placements`,
	houseVisited: `${NAMESPACE}:house-visited`,
	houseRecord: `${NAMESPACE}:house-record`,
	houseWeather: `${NAMESPACE}:house-weather`,
	houseWrittenMoves: `${NAMESPACE}:house-written-moves`,
	houseKeyHints: `${NAMESPACE}:house-key-hints`,
	houseSingleKeys: `${NAMESPACE}:house-single-keys`,
	houseTapMoves: `${NAMESPACE}:house-tap-moves`,
	houseMuted: `${NAMESPACE}:house-muted`,
	houseFestivities: `${NAMESPACE}:house-festivities`,
	houseQuality: `${NAMESPACE}:house-quality`,
	houseDiscoveries: `${NAMESPACE}:house-discoveries`,
	/** These six in sessionStorage, unlike the others. */
	eraseAsked: `${NAMESPACE}:erase-asked`,
	lastChange: `${NAMESPACE}:last-change`,
	restoreAsked: `${NAMESPACE}:restore-asked`,
	introSeen: `${NAMESPACE}:intro-seen`,
	houseGraphicsSeen: `${NAMESPACE}:house-graphics-seen`,
	houseSitting: `${NAMESPACE}:house-sitting`,
	houseAchievements: `${NAMESPACE}:house-achievements`,
} as const;

/** The IndexedDB with the photos of the figures and their cutouts. */
export const FIGURES_DATABASE = `${NAMESPACE}:figures`;
