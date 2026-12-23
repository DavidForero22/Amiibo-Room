import { useState } from "react";
import { useAmiibo, type Amiibo } from "../context/AmiiboContext";
import { useGift } from "./useGift";
import { formatTime, preloadImage } from "./utils";

const OPENING_MS = 800;

/** How the unlock page presents a gift: the box opens, then a dialog reveals the figure. */
export const useUnlockLogic = () => {
	const { triggerConfetti } = useAmiibo();
	const { remainingTime, isLocked, isComplete, error, draw, claim } = useGift();
	const [unlockedAmiibo, setUnlockedAmiibo] = useState<Amiibo | null>(null);
	const [isOpeningAnim, setIsOpeningAnim] = useState(false);

	const handleUnlock = async () => {
		if (isOpeningAnim || isLocked) return;
		setIsOpeningAnim(true);
		const gift = await draw();
		if (!gift) return setIsOpeningAnim(false);

		await Promise.all([
			new Promise((resolve) => setTimeout(resolve, OPENING_MS)),
			preloadImage(gift.imgwebp ?? gift.image),
		]);
		setUnlockedAmiibo(claim(gift));
		triggerConfetti();
	};

	const closeModal = () => {
		setUnlockedAmiibo(null);
		setIsOpeningAnim(false);
	};

	return {
		unlockedAmiibo,
		isOpeningAnim,
		remainingTime,
		isLocked,
		isCollectionComplete: isComplete,
		error,
		handleUnlock,
		retry: () => void handleUnlock(),
		closeModal,
		formatTime,
	};
};
