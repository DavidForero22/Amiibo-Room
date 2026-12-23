import { memo } from "react";
import type { Sight } from "../telescope/sights";
import { drawSketch, SKETCH } from "./sketch";

interface Props {
	sight: Sight;
	/** What is written in red next to it. */
	label?: string;
	isSmall?: boolean;
}

/** A pencil drawing. Each line knows its turn, to draw itself in order. */
const SightSketch: React.FC<Props> = ({ sight, label, isSmall }) => (
	<svg
		className="notebook-sketch"
		viewBox={isSmall ? "38 12 224 186" : `0 0 ${SKETCH.width} ${SKETCH.height}`}
		aria-hidden="true"
	>
		{drawSketch(sight, isSmall).map((mark, i) => {
			const order = { "--order": i } as React.CSSProperties;
			switch (mark.kind) {
				case "stroke":
					return (
						<path
							key={i}
							className={mark.ink === "red" ? "is-red" : undefined}
							style={order}
							d={mark.d}
							pathLength={1}
							strokeWidth={mark.width}
							opacity={mark.isFaint ? 0.6 : 1}
						/>
					);
				case "dot":
					return <circle key={i} cx={mark.at[0]} cy={mark.at[1]} r={mark.radius} style={{ fill: mark.fill }} />;
				case "word":
					return <text key={i} x={mark.at[0]} y={mark.at[1]}>{label}</text>;
			}
		})}
	</svg>
);

export default memo(SightSketch);
