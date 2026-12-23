import { useEffect, useState } from "react";
import type { Gift } from "../../logic/useGift";
import type { Figure } from "../engine/figures/figure";
import type { HouseEngine } from "../engine/HouseEngine";

/** The wait counts down by the second. A bigger last step means the page was asleep. */
const LAST_STEP_MS = 3000;

/**
 * Whether there is a parcel at the door. If the wait ends in front of the
 * person, the van brings it; if they were away, it is already there.
 * `receive` shows the van and resolves when it has gone.
 */
export const useDelivery = (gift: Gift, engine: HouseEngine | null, receive: () => Promise<void>) => {
	const { remainingTime, isLocked, isComplete } = gift;
	const [isArriving, setIsArriving] = useState(false);
	const [lastWait, setLastWait] = useState(remainingTime);
	/** Set while testing: this one opens without waiting and leaves no trace. */
	const [sample, setSample] = useState<Figure | null>(null);

	if (remainingTime !== lastWait) {
		setLastWait(remainingTime);
		const hasJustEnded = !isLocked && lastWait <= LAST_STEP_MS;
		if (hasJustEnded && !isComplete && document.visibilityState === "visible") setIsArriving(true);
	}

	useEffect(() => {
		if (!isArriving || !engine) return;
		let left = false;
		receive()
			.catch(console.error)
			.finally(() => {
				if (!left) setIsArriving(false);
			});
		return () => {
			left = true;
		};
	}, [isArriving, engine, receive]);

	return {
		isArriving,
		isThere: !isArriving && (sample !== null || (!isLocked && !isComplete)),
		sample,
		sendSample: (figure: Figure) => {
			setSample(figure);
			setIsArriving(true);
		},
		clearSample: () => setSample(null),
	};
};
