import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { keepNextTap } from "../engine/input/keepNextTap";
import type { Screen } from "../engine/screen";
import "../../styles/house-mirror.css";

/** In front of the bathroom mirror: the glass is the one in the room, and this only takes the finger to it. */
const MirrorScreen: React.FC<{ screen: Screen }> = ({ screen }) => {
	const { t } = useTranslation();
	const leave = useRef<HTMLButtonElement>(null);
	const glass = useRef<HTMLDivElement>(null);
	const { surface, close } = screen;

	useEffect(() => leave.current?.focus({ preventScroll: true }), []);

	useEffect(() => keepNextTap(glass.current!), []);

	return (
		<section
			className="mirror"
			role="dialog"
			aria-modal="true"
			aria-label={t("house.bathroom.objects.mirror")}
			onKeyDown={({ key }) => {
				if (key === "Escape") close();
			}}
		>
			<div
				ref={glass}
				onPointerDown={({ nativeEvent, currentTarget }) => {
					if (!nativeEvent.isPrimary || nativeEvent.button !== 0) return;
					currentTarget.setPointerCapture(nativeEvent.pointerId);
					surface?.point(nativeEvent.clientX, nativeEvent.clientY, true);
				}}
				onPointerMove={({ nativeEvent }) => {
					if (!nativeEvent.isPrimary) return;
					const passed = nativeEvent.getCoalescedEvents?.() ?? [];
					for (const { clientX, clientY, buttons } of passed.length ? passed : [nativeEvent]) surface?.point(clientX, clientY, (buttons & 1) === 1);
				}}
				onPointerUp={surface?.lift}
				onPointerCancel={surface?.lift}
			/>
			<button type="button" ref={leave} aria-keyshortcuts="Escape" onClick={close}>
				{t("house.ui.leaveGame")}
				<kbd aria-hidden="true">Esc</kbd>
			</button>
			{/* Only for the keyboard: with a pointer one draws */}
			<button type="button" className="mirror-write" onClick={surface?.write}>{t("house.bathroom.write")}</button>
		</section>
	);
};

export default MirrorScreen;
