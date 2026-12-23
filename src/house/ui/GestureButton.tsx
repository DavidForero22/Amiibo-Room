import { useEffect, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import type { HouseEngine } from "../engine/HouseEngine";
import type { GestureRequest } from "../engine/input/Gesture";

interface Props {
	engine: HouseEngine;
	gesture: GestureRequest;
	ref: RefObject<HTMLButtonElement | null>;
}

/** Holding this button does the same as the gesture with the pointer. */
const GestureButton: React.FC<Props> = ({ engine, gesture, ref }) => {
	const { t } = useTranslation();

	useEffect(() => {
		ref.current?.focus({ preventScroll: true });
		const release = () => engine.holdGesture(false);
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") engine.cancelGesture();
		};
		window.addEventListener("pointerup", release);
		window.addEventListener("pointercancel", release);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerup", release);
			window.removeEventListener("pointercancel", release);
			window.removeEventListener("keydown", onKey);
		};
	}, [engine, ref]);

	const isPress = (event: React.KeyboardEvent) => event.key === " " || event.key === "Enter";

	return (
		<>
			<p className="house-hint" id="house-gesture-hint">
				{t(gesture.hint)}
			</p>
			<button
				ref={ref}
				type="button"
				className="house-go house-go-hold"
				aria-describedby="house-gesture-hint"
				onPointerDown={() => engine.holdGesture(true)}
				onKeyDown={(event) => {
					if (!isPress(event)) return;
					event.preventDefault();
					engine.holdGesture(true);
				}}
				onKeyUp={(event) => isPress(event) && engine.holdGesture(false)}
				onBlur={() => engine.holdGesture(false)}
				onContextMenu={(event) => event.preventDefault()}
			>
				<span>{t(gesture.label)}</span>
			</button>
		</>
	);
};

export default GestureButton;
