import { STORAGE_KEYS } from "../../storageKeys";
import { ACHIEVEMENT_IDS, ACHIEVEMENTS, LAST_ONE, type AchievementId } from "../achievements/catalogue";

/** When each achievement was won. */
export type Won = Readonly<Partial<Record<AchievementId, string>>>;

/** How many times it has happened, or which different things have been done. */
type Steps = number | string[];

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

const isSteps = (value: unknown): value is Steps =>
	Number.isFinite(value) || (Array.isArray(value) && value.every((step) => typeof step === "string"));

const read = (): { won: Won; steps: Map<string, Steps> } => {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.houseAchievements) ?? "null");
		if (!isRecord(stored)) return { won: {}, steps: new Map() };
		const won = isRecord(stored.won) ? stored.won : {};
		const steps = isRecord(stored.steps) ? stored.steps : {};
		return {
			won: Object.fromEntries(Object.entries(won).filter(([id, date]) => Object.hasOwn(ACHIEVEMENTS, id) && typeof date === "string" && !Number.isNaN(Date.parse(date)))),
			steps: new Map(Object.entries(steps).filter((entry): entry is [string, Steps] => isSteps(entry[1]))),
		};
	} catch {
		return { won: {}, steps: new Map() };
	}
};

/** What has been won and how far along the rest are. */
export class AchievementLog {
	won: Won;
	private isSaved = true;
	private readonly steps: Map<string, Steps>;

	constructor() {
		const { won, steps } = read();
		this.won = won;
		this.steps = steps;
	}

	/**
	 * Notes that something has happened. `subject` counts each one apart, for
	 * what a single figure has to do.
	 * @returns what has been won with it.
	 */
	note(id: AchievementId, step?: string, subject?: string): AchievementId[] {
		if (this.won[id]) return [];
		const { goal } = ACHIEVEMENTS[id];
		const key = subject ? `${id}/${subject}` : id;
		const before = this.steps.get(key);
		if (step === undefined) this.steps.set(key, (typeof before === "number" ? before : 0) + 1);
		else {
			const done = Array.isArray(before) ? before : [];
			if (done.includes(step)) return [];
			this.steps.set(key, [...done, step]);
		}
		const now = this.steps.get(key)!;
		const news = (typeof now === "number" ? now : now.length) >= goal ? this.win(id) : [];
		this.save();
		return news;
	}

	/** From now on, until the page is closed, nothing leaves a trace. */
	stopSaving() {
		this.isSaved = false;
	}

	/** Wins the first one that is missing. */
	winNext(): AchievementId[] {
		const next = ACHIEVEMENT_IDS.find((id) => id !== LAST_ONE && !this.won[id]);
		return next ? this.win(next) : [];
	}

	/** Wins all that are missing. */
	winAll(): AchievementId[] {
		return ACHIEVEMENT_IDS.flatMap((id) => (id === LAST_ONE || this.won[id] ? [] : this.win(id)));
	}

	/** Back to the start, with nothing won nor half done. */
	clear() {
		this.won = {};
		this.steps.clear();
	}

	private win(id: AchievementId): AchievementId[] {
		this.won = { ...this.won, [id]: new Date().toISOString() };
		for (const key of [...this.steps.keys()]) if (key === id || key.startsWith(`${id}/`)) this.steps.delete(key);
		const hasTheRest = id !== LAST_ONE && ACHIEVEMENT_IDS.every((one) => one === LAST_ONE || this.won[one]);
		return hasTheRest ? [id, ...this.win(LAST_ONE)] : [id];
	}

	private save() {
		if (!this.isSaved) return;
		try {
			localStorage.setItem(
				STORAGE_KEYS.houseAchievements, JSON.stringify({ won: this.won, steps: Object.fromEntries(this.steps) })
			);
		} catch {
			// Full or unavailable: they last until the page is closed
		}
	}
}
