import { memo } from "react";
import type { AchievementId } from "../../achievements/catalogue";
import { drawBlankStamp, SHEET_URL, sheetPosition, STAMP } from "../../achievements/stamps/stamp";

interface FaceProps {
	number: number;
	/** Only of one that has been won. */
	id?: AchievementId;
	/** None if its place is free. */
	stars: number;
}

/** A stamp as an image: printed, or still blank. */
export const StampFace: React.FC<FaceProps> = ({ number, id, stars }) =>
	id ? (
		<span className="sheet-face" style={{ backgroundImage: `url("${SHEET_URL}")`, ...sheetPosition(id) }} />
	) : (
		<svg
			className="sheet-face"
			viewBox={`0 0 ${STAMP.width} ${STAMP.height}`}
			aria-hidden="true"
			dangerouslySetInnerHTML={{ __html: drawBlankStamp(number, stars) }}
		/>
	);

interface Props extends FaceProps {
	label: string;
	/** Its hole is left on the sheet. */
	isAway: boolean;
	/** Where it grows from. */
	x: number;
	y: number;
}

/** A stamp on the sheet. The sheet itself deals with what is done to it, by its number. */
const SheetCell: React.FC<Props> = ({ label, isAway, x, y, ...face }) => (
	<button
		type="button"
		className="sheet-cell"
		data-number={face.number}
		data-away={isAway || undefined}
		aria-disabled={face.stars === 0 || undefined}
		aria-label={label}
	>
		<span style={{ transformOrigin: `${x * 100}% ${y * 100}%` }}>
			<StampFace {...face} />
		</span>
	</button>
);

export default memo(SheetCell);
