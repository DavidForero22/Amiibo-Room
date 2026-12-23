import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { DOOR_BULBS } from "../engine/passage";
import type { BuiltRoomId } from "../rooms";
import "../../styles/house-doorway.css";

/** A change of room, from going dark to being in the other one. */
export interface Trip {
	to: BuiltRoomId;
	/** Bulbs lit: they tell how much of the room is ready. */
	lit: number;
	/** The room can be seen: the door opens and the view goes through it. */
	isOpen: boolean;
}

interface Props {
	trip: Trip;
	/** The canvas with the room behind. */
	stage: React.RefObject<HTMLElement | null>;
	/** The view is already inside. */
	onEnd: () => void;
}

/** The leaf of the door that leads to each room, as in the house. */
const LEAVES: Record<BuiltRoomId, string> = {
	bedroom: "#35645a",
	outside: "#1f7a70",
	kitchen: "#7a4540",
	bathroom: "#3c6d6c",
	laundry: "#3d5a78",
	livingRoom: "#a9573a",
	arcade: "#7a3550",
	garage: "#4f6670",
	greenhouse: "#4f7a4a",
	library: "#3d5a44",
	darkroom: "#6b2620",
	attic: "#7a5a38",
	roof: "#3a4f7a",
};

const OPEN_MS = 300;
/** The view sets off before the door has fully opened. */
const CROSS_DELAY_MS = 130;
const CROSS_MS = 480;
/** Size of the room when seen from afar, through the door. */
const FAR = 0.72;
/** Points of the path: the size of the door grows by a factor, which no easing does. */
const STEPS = 16;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/** The door of the room one is going to. Behind it there is the room itself, not a picture. */
const Doorway: React.FC<Props> = ({ trip: { to, lit, isOpen }, stage, onEnd }) => {
	const { t } = useTranslation();
	const scene = useRef<HTMLDivElement>(null);
	const hole = useRef<HTMLDivElement>(null);
	const leaf = useRef<HTMLDivElement>(null);
	const end = useRef(onEnd);
	useEffect(() => {
		end.current = onEnd;
	});
	const name = t(`house.${to}.name`);

	useEffect(() => {
		const room = stage.current;
		if (!isOpen || !scene.current || !hole.current || !leaf.current || !room) return;
		const { innerWidth, innerHeight } = window;
		const { left, top, width, height } = hole.current.getBoundingClientRect();
		const [x, y] = [left + width / 2, top + height / 2];
		// Enough for its frame to leave the screen on all sides
		const reach = 1.04 * Math.max(
			(2 * Math.max(x, innerWidth - x)) / width,
			(2 * Math.max(y, innerHeight - y)) / height
		);
		const path = Array.from({ length: STEPS + 1 }, (_, i) => reach ** easeInOut(i / STEPS));
		const timing: KeyframeAnimationOptions = { duration: CROSS_MS, delay: CROSS_DELAY_MS, fill: "both" };

		scene.current.style.transformOrigin = `${x}px ${y}px`;
		const crossing = scene.current.animate(path.map((size) => ({ transform: `scale(${size})` })), timing);
		const animations = [
			crossing,
			leaf.current.animate(
				[{ transform: "rotateY(0)" }, { transform: "rotateY(86deg)" }],
				{ duration: OPEN_MS, easing: "cubic-bezier(0.4, 0, 0.3, 1)", fill: "both" }
			),
			leaf.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: CROSS_DELAY_MS + CROSS_MS * 0.45, fill: "both" }),
			// It comes closer until it takes up the screen, always behind the whole of the hole
			room.animate(
				path.map((size) => {
					const near = Math.min(1, Math.max(FAR, (height * size) / (innerHeight * 0.94), (width * size) / (innerWidth * 0.94)));
					const drop = ((y - innerHeight / 2) * (1 - near)) / (1 - FAR);
					return { transform: `translateY(${drop}px) scale(${near})` };
				}),
				timing
			),
		];
		crossing.finished.then(() => end.current(), () => {});
		return () => animations.forEach((animation) => animation.cancel());
	}, [isOpen, stage]);

	return (
		<div className="house-doorway" data-open={isOpen || undefined} aria-hidden="true">
			<div className="house-doorway-scene" ref={scene}>
				<div className="house-doorway-wall" />
				<div className="house-doorway-hole" ref={hole}>
					<div className="house-doorway-leaf" ref={leaf} style={{ background: LEAVES[to] }}>
						<i />
						<i />
						<b />
					</div>
				</div>
				<div className="house-doorway-frame" />
				<div className="house-doorway-lintel">
					{Array.from({ length: DOOR_BULBS }, (_, i) => (
						<i key={i} data-on={i < lit || undefined} />
					))}
				</div>
				<div className="house-doorway-sign">{name.charAt(0).toUpperCase() + name.slice(1)}</div>
			</div>
		</div>
	);
};

export default Doorway;
