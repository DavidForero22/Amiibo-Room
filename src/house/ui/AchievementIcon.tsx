import { memo, useId } from "react";
import type { AchievementId } from "../achievements/catalogue";
import { drawLockedStamp, drawStamp, STAMP } from "../achievements/stamps/stamp";

interface Props {
	id: AchievementId;
	/** Without it, the stamp is still to be printed and gives nothing away. */
	isWon?: boolean;
}

/** The stamp of an achievement. */
const AchievementIcon: React.FC<Props> = ({ id, isWon = false }) => {
	// Goes inside url(), where not everything React puts in an id is allowed
	const uid = `stamp-${useId().replace(/\W/g, "")}`;
	return (
		<svg
			className="house-stamp"
			viewBox={`0 0 ${STAMP.width} ${STAMP.height}`}
			aria-hidden="true"
			// Always our own drawings: nothing the user writes gets here
			dangerouslySetInnerHTML={{ __html: isWon ? drawStamp(id, uid) : drawLockedStamp(id, uid) }}
		/>
	);
};

export default memo(AchievementIcon);
