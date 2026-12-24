import { useCallback, useEffect, useState } from "react";
import type { AchievementId } from "../achievements/catalogue";
import { AchievementLog } from "../state/achievements";

/**
 * What has been won in the house, and what has just been won and is yet to be
 * shown. With test figures in the house (`isTesting`) nothing more is saved.
 */
export const useAchievements = (isTesting: boolean) => {
	const [log] = useState(() => new AchievementLog());
	const [won, setWon] = useState(log.won);
	const [news, setNews] = useState<readonly AchievementId[]>([]);

	useEffect(() => {
		if (isTesting) log.stopSaving();
	}, [log, isTesting]);

	const show = useCallback((added: readonly AchievementId[]) => {
		if (!added.length) return;
		setWon(log.won);
		setNews((news) => [...news, ...added]);
	}, [log]);

	/** Something that counts for an achievement has happened. See `AchievementLog.note`. */
	const achieve = useCallback(
		(id: AchievementId, step?: string, subject?: string) => show(log.note(id, step, subject)),
		[log, show]
	);

	/** Wins the next one without saving it, to see how it looks. */
	const winSample = useCallback(() => {
		log.stopSaving();
		show(log.winNext());
	}, [log, show]);

	/** The same with all of them. Only the last one is told, or it would take minutes. */
	const winAll = useCallback(() => {
		log.stopSaving();
		show(log.winAll().slice(-1));
	}, [log, show]);

	/** Takes them all away, without saving it either. */
	const loseAll = useCallback(() => {
		log.stopSaving();
		log.clear();
		setWon(log.won);
	}, [log]);

	/** The first `count` of the news have been told. */
	const dismiss = useCallback((count: number) => setNews((news) => news.slice(count)), []);

	return { won, news, dismiss, achieve, winSample, winAll, loseAll };
};
