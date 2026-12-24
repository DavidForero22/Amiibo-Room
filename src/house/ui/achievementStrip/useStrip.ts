import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useMotion } from "../../../context/MotionContext";
import { ACHIEVEMENTS, type AchievementId } from "../../achievements/catalogue";
import { printedStamp, RARITIES } from "../../achievements/stamps/stamp";
import type { Sound } from "../../engine/sound";
import { arrive, comeOut, leave, tuck } from "./stripMotion";

/** The stamps that fit on the strip. */
const MOST = 3;
/** How long it stays still, and how much more with each star of the best one. */
const SHOWN_MS = 4600;
const STAR_MS = 900;
/** What a text stays before the next achievement can take its place. */
const READ_MS = 1300;
const TICK_MS = 50;
/** What can go by with no strip for the next achievement to still be in a row. */
const ROW_MS = 10_000;
/** The strip does not wait longer for the image of its stamps. */
const DOWNLOAD_MS = 1500;

export interface Strip {
	/** Another one each time it comes from out of the screen. */
	key: number;
	shown: readonly AchievementId[];
	/** The last ones of `shown`, that have just come: the text is about them. */
	batch: readonly AchievementId[];
	/** Place of the first of `shown` among the ones won in a row. */
	first: number;
	/** Since it came, with the ones that have already left. */
	total: number;
}

export interface StripOptions {
	/** What has been won and is yet to be told, oldest first. */
	news: readonly AchievementId[];
	/** Nothing covers the house. */
	isReady: boolean;
	/** Something else is going on: what is on the strip has to go at once. */
	isAway: boolean;
	sound?: Sound;
	/** The first `count` of `news` have been told. */
	onTold: (count: number) => void;
}

/** So that the strip comes with its stamps already printed. */
const stampsReady = (ids: readonly AchievementId[]) => {
	const images = ids.map((id) => {
		const image = new Image();
		image.src = printedStamp(id);
		return image.decode();
	});
	return Promise.race([Promise.allSettled(images), new Promise((resolve) => setTimeout(resolve, DOWNLOAD_MS))]);
};

/** Of the best one. */
const starsIn = (ids: readonly AchievementId[]) => Math.max(...ids.map((id) => RARITIES[ACHIEVEMENTS[id].rarity].stars));

/**
 * Tells what has been won on a strip of stamps. What is won meanwhile joins it,
 * and once it is full the oldest stamps leave room.
 */
export const useStrip = (options: StripOptions, box: RefObject<HTMLElement | null>, layer: RefObject<HTMLElement | null>) => {
	const { reduceMotion } = useMotion();
	const [strip, setStrip] = useState<Strip | null>(null);
	const latest = useRef({ ...options, reduceMotion });
	/** Of the one telling, so that no two do it at once. */
	const teller = useRef<symbol | null>(null);
	const isDismissed = useRef(false);
	/** How many go in a row, and when the last strip left. */
	const row = useRef({ count: 0, leftAt: -Infinity });

	useLayoutEffect(() => {
		latest.current = { ...options, reduceMotion };
	});

	/** What is waiting after the first `told` ones, if this is a good moment. */
	const waiting = (told: number) => {
		const { news, isReady, isAway } = latest.current;
		return isReady && !isAway ? news.slice(told, told + MOST) : [];
	};

	/**
	 * Leaves time to read the strip: all of it, holding while it is being
	 * pointed at, or just enough if more is waiting.
	 * @returns whether there has been time.
	 */
	const read = ({ shown, batch }: Strip, isTelling: () => boolean) =>
		new Promise<boolean>((resolve) => {
			let left = SHOWN_MS + (starsIn(shown) - 1) * STAR_MS;
			let spent = 0;
			let last = performance.now();
			const tick = () => {
				const now = performance.now();
				const step = document.hidden ? 0 : now - last;
				last = now;
				spent += step;
				if (!box.current?.matches(":hover, :has(:focus-visible)")) left -= step;
				const isRead = spent >= READ_MS;
				const isOver = left <= 0 || isDismissed.current || latest.current.isAway || !isTelling();
				if (isOver || (isRead && waiting(batch.length).length)) resolve(isRead || isDismissed.current);
				else setTimeout(tick, TICK_MS);
			};
			tick();
		});

	const tell = async () => {
		const me = Symbol();
		teller.current = me;
		const isTelling = () => teller.current === me;
		const isCalm = () => latest.current.reduceMotion;
		// React does not let the page be updated at once from an effect
		await Promise.resolve();

		let now: Strip | null = null;
		while (isTelling()) {
			const batch = waiting(now?.batch.length ?? 0);
			if (batch.length) {
				await stampsReady(batch);
				if (!isTelling()) return;
				if (latest.current.isAway) continue;
				if (!now) {
					isDismissed.current = false;
					const at = performance.now();
					const first = at - row.current.leftAt < ROW_MS ? row.current.count : 0;
					const next: Strip = { key: at, shown: batch, batch, first, total: batch.length };
					flushSync(() => setStrip(next));
					now = next;
					latest.current.sound?.achievement(starsIn(batch), first);
					if (box.current) await arrive(box.current, isCalm());
				} else {
					const all = [...now.shown, ...batch];
					const shown = all.slice(-MOST);
					const told = now.batch.length;
					const gone = { ids: all.slice(0, -MOST), first: now.first };
					const first = now.first + gone.ids.length;
					const next: Strip = { key: now.key, shown, batch, first, total: now.total + batch.length };
					if (box.current && layer.current) {
						await tuck(box.current, layer.current, gone, shown.length, isCalm(), latest.current.sound);
					}
					if (!isTelling()) return;
					flushSync(() => {
						latest.current.onTold(told);
						setStrip(next);
					});
					now = next;
					latest.current.sound?.achievement(starsIn(batch), first + shown.length - batch.length);
					if (box.current) await comeOut(box.current, batch.length, isCalm());
				}
			} else if (!now) break;
			if (!isTelling()) return;

			const isRead = await read(now, isTelling);
			if (!isTelling()) return;
			if (!isDismissed.current && waiting(now.batch.length).length) continue;

			if (box.current && layer.current) {
				await leave(box.current, layer.current, { ids: now.shown, first: now.first }, isCalm(), latest.current.sound);
			}
			row.current = { count: now.first + now.shown.length, leftAt: performance.now() };
			if (!isTelling()) return;
			const told = isRead ? now.batch.length : 0;
			flushSync(() => {
				if (told) latest.current.onTold(told);
				setStrip(null);
			});
			now = null;
		}
		teller.current = null;
	};

	const { news, isReady, isAway } = options;
	useEffect(() => {
		if (news.length && isReady && !isAway && !teller.current) void tell();
	});

	useEffect(
		() => () => {
			teller.current = null;
		},
		[]
	);

	const dismiss = useCallback(() => {
		isDismissed.current = true;
	}, []);

	return { strip, dismiss };
};
