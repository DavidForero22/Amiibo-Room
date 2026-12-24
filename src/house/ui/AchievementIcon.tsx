import { memo, useId } from "react";
import type { AchievementId } from "../achievements/catalogue";
import { drawStamp, STAMP } from "../achievements/stamps/stamp";

interface Props {
	id: AchievementId;
}

/** The stamp of an achievement that has been won. */
const AchievementIcon: React.FC<Props> = ({ id }) => {
	// Goes inside url(), where not everything React puts in an id is allowed
	const uid = `stamp-${useId().replace(/\W/g, "")}`;
	return (
		<svg
			className="house-stamp"
			viewBox={`0 0 ${STAMP.width} ${STAMP.height}`}
			aria-hidden="true"
			// Always our own drawings: nothing the user writes gets here
			dangerouslySetInnerHTML={{ __html: drawStamp(id, uid) }}
		/>
	);
};

export default memo(AchievementIcon);
