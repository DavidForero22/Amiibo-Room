import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Amiibo } from "../context/AmiiboContext";
import { useAmiibo } from "../context/useAmiibo";
import { local } from "../storage";
import { STORAGE_KEYS } from "../storageKeys";
import { notifyParcel } from "./notifications";
import {
	amiiboId,
	ApiError,
	type ApiErrorCode,
	getFullAmiiboList,
} from "./utils";

/** Time between gifts. */
const WAIT_MS = 2 * 60 * 60 * 1000;

const readWait = () => {
	const last = parseInt(local.getItem(STORAGE_KEYS.lastUnlockTime) ?? "", 10);
	return Number.isNaN(last) ? 0 : Math.max(0, last + WAIT_MS - Date.now());
};

/**
 * The figure inside the gift. It stays the same until it is claimed, so
 * walking away or reloading is not a way to draw again.
 */
const chooseFrom = (available: readonly Amiibo[]): Amiibo | null => {
	const chosen = local.getItem(STORAGE_KEYS.pendingGift);
	const gift =
		available.find((amiibo) => amiiboId(amiibo) === chosen) ??
		available[Math.floor(Math.random() * available.length)];
	if (!gift) return null;
	local.setItem(STORAGE_KEYS.pendingGift, amiiboId(gift));
	return gift;
};

/**
 * The rules of the gift, shared by every way of opening it: the wait, which
 * figure it holds and when it becomes yours. How it is shown is not its concern.
 * `known` is every figure there is, or null until it is known.
 */
export const useGift = (known: readonly Amiibo[] | null) => {
	const { unlockAmiibo, userAmiibos } = useAmiibo();
	const [remainingTime, setRemainingTime] = useState(readWait);
	const [isDrawing, setIsDrawing] = useState(false);
	const [error, setError] = useState<ApiErrorCode | null>(null);
	/** The list as it was when looking inside the gift, if that was needed. */
	const [drawnFrom, setDrawnFrom] = useState<readonly Amiibo[] | null>(null);
	const catalog = drawnFrom ?? known;

	const ownedIds = useMemo(() => new Set(userAmiibos.map(amiiboId)), [userAmiibos]);
	const isComplete = catalog !== null && catalog.every((amiibo) => ownedIds.has(amiiboId(amiibo)));

	// The animation of a gift takes a while: by the end, these may have changed
	const latest = useRef({ ownedIds, unlockAmiibo });
	useEffect(() => {
		latest.current = { ownedIds, unlockAmiibo };
	});

	useEffect(() => {
		const check = (isFirst: boolean) => {
			const left = readWait();
			setRemainingTime(left);
			if (left > 0) return local.setItem(STORAGE_KEYS.notificationSent, "false");
			if (local.getItem(STORAGE_KEYS.notificationSent) !== "false") return;
			local.setItem(STORAGE_KEYS.notificationSent, "true");
			// Only if the wait ends with the page open, not on finding it over
			if (!isFirst) notifyParcel();
		};
		check(true);
		const timer = setInterval(() => check(false), 1000);
		return () => clearInterval(timer);
	}, []);

	/** Looks inside the gift. It is not yours until `claim`. @returns null if there is none, or on error. */
	const draw = useCallback(async (): Promise<Amiibo | null> => {
		setError(null);
		if (readWait() > 0) return null;
		setIsDrawing(true);
		try {
			const list = await getFullAmiiboList();
			setDrawnFrom(list);
			return chooseFrom(list.filter((amiibo) => !latest.current.ownedIds.has(amiiboId(amiibo))));
		} catch (error) {
			console.error(error);
			setError(error instanceof ApiError ? error.code : "unknown");
			return null;
		} finally {
			setIsDrawing(false);
		}
	}, []);

	/** Saves the figure and starts the next wait. Call it as soon as the gift opens, before any animation. */
	const claim = useCallback((gift: Amiibo): Amiibo => {
		const saved: Amiibo = { ...gift, unlockedAt: new Date().toISOString() };
		delete saved.type;
		// It may have been opened in another tab meanwhile
		if (latest.current.ownedIds.has(amiiboId(gift))) return saved;
		latest.current.unlockAmiibo(saved);
		local.setItem(STORAGE_KEYS.lastUnlockTime, Date.now().toString());
		local.setItem(STORAGE_KEYS.notificationSent, "false");
		local.removeItem(STORAGE_KEYS.pendingGift);
		setRemainingTime(WAIT_MS);
		return saved;
	}, []);

	return { remainingTime, isLocked: remainingTime > 0, isComplete, isDrawing, error, draw, claim };
};

export type Gift = ReturnType<typeof useGift>;
