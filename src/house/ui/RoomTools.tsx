import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { IconType } from "react-icons";
import { IoGridOutline, IoPulseOutline, IoSettingsOutline, IoTrophyOutline, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { useMotion } from "../../context/useMotion";
import { STORAGE_KEYS } from "../../storageKeys";
import type { HouseEngine } from "../engine/HouseEngine";
import LetterKey from "./LetterKey";
import { isWindowOpen, useShortcuts } from "./useShortcuts";
import { useKeyName } from "./useSingleKeys";
import { useSwitch } from "./useSwitch";

interface Props {
	engine: HouseEngine;
	/** Outdoors there is nobody to tidy. */
	hasFigures: boolean;
	/** They are on sight, so their keys work. */
	hasKeys: boolean;
	onAchievements: () => void;
	/** With the button, for the window to come out of it. */
	onOptions: (opener: HTMLElement) => void;
}

interface Tool {
	id: string;
	name: string;
	/** The same in every language. */
	key: string;
	Icon: IconType;
	/** Of the light behind it. */
	color: string;
	onClick: (button: HTMLElement) => void;
	isPressed?: boolean;
	opensDialog?: true;
}

/** The light behind a tool. It stays where it was when it goes out, to fade there. */
interface Light {
	tool: string;
	color: string;
	top: number;
	height: number;
	isOn: boolean;
	/** It comes from another tool, instead of appearing. */
	slides: boolean;
}

/** The answer of the tools that act at once. It is biggest right after the click, or it would seem late. */
const bounce = (button: HTMLElement) =>
	button.querySelector(".house-tools-icon")?.animate(
		{ transform: ["scale(1)", "scale(1.45)", "scale(0.9)", "scale(1.08)", "scale(1)"], offset: [0, 0.2, 0.52, 0.78, 1], easing: "ease-out" },
		{ duration: 300 }
	);

/** What can be done to the whole room at once, the achievements and the options. */
const RoomTools: React.FC<Props> = ({ engine, hasFigures, hasKeys, onAchievements, onOptions }) => {
	const { t } = useTranslation();
	const { reduceMotion } = useMotion();
	const strip = useRef<HTMLDivElement>(null);
	const { isOn: isMuted, toggle: toggleSound } = useSwitch(STORAGE_KEYS.houseMuted);
	const keyName = useKeyName();
	const [light, setLight] = useState<Light | null>(null);

	useEffect(() => engine.setMuted(isMuted), [engine, isMuted]);

	const tools: Tool[] = [
		...(hasFigures ? [{ id: "tidy", key: "O", name: t("house.ui.tidy"), Icon: IoGridOutline, color: "#1f7a70", onClick: () => engine.tidy() }] : []),
		{ id: "shake", key: "S", name: t("house.ui.shake"), Icon: IoPulseOutline, color: "#b93a2b", onClick: () => engine.shake() },
		{
			id: "sound", key: "N", name: t("house.ui.sound"), Icon: isMuted ? IoVolumeMuteOutline : IoVolumeHighOutline, color: "#2f6aa3",
			onClick: toggleSound, isPressed: !isMuted,
		},
		{ id: "achievements", key: "L", name: t("house.achievements.short"), Icon: IoTrophyOutline, color: "#99650f", onClick: onAchievements, opensDialog: true },
		{ id: "options", key: "P", name: t("house.options.title"), Icon: IoSettingsOutline, color: "#6d4a9c", onClick: onOptions, opensDialog: true },
	];

	const lightUp = ({ id, color }: Tool, { offsetTop, offsetHeight }: HTMLElement) =>
		setLight((before) => ({
			tool: id, color, top: offsetTop, height: offsetHeight, isOn: true, slides: before?.isOn ?? false,
		}));
	const putOut = () => setLight((before) => before && { ...before, isOn: false });

	const press = (tool: Tool, button: HTMLElement) => {
		if (tool.opensDialog) lightUp(tool, button);
		else if (!reduceMotion) bounce(button);
		tool.onClick(button);
	};

	const pressByKey = (tool: Tool) => {
		const button = strip.current?.querySelector<HTMLElement>(`[data-tool="${tool.id}"]`);
		if (!button || isWindowOpen()) return;
		if (!tool.opensDialog && !reduceMotion) bounce(button);
		tool.onClick(button);
	};
	useShortcuts(Object.fromEntries(tools.map((tool) => [tool.key.toLowerCase(), () => pressByKey(tool)])), hasKeys);

	const isOn = light?.isOn ?? false;
	useEffect(() => {
		if (!isOn) return;
		// After a window the pointer may be far away, and it would never leave the strip
		const onDown = ({ target }: PointerEvent) => {
			if (!isWindowOpen() && !strip.current?.contains(target as Node)) putOut();
		};
		window.addEventListener("pointerdown", onDown);
		return () => window.removeEventListener("pointerdown", onDown);
	}, [isOn]);

	return (
		<div className="house-tools">
			<div
				ref={strip}
				onPointerLeave={() => isWindowOpen() || putOut()}
				onBlur={({ currentTarget }) => isWindowOpen() || currentTarget.matches(":hover") || putOut()}
			>
				<i
					className="house-tools-light"
					aria-hidden="true"
					data-on={light?.isOn || undefined}
					data-slides={light?.slides || undefined}
					style={light ? { height: light.height, transform: `translateY(${light.top}px)`, color: light.color } : undefined}
				/>
				{tools.map((tool) => (
					<button
						key={tool.id}
						type="button"
						data-tool={tool.id}
						data-lit={(light?.isOn && light.tool === tool.id) || undefined}
						aria-pressed={tool.isPressed}
						aria-haspopup={tool.opensDialog && "dialog"}
						aria-keyshortcuts={keyName(tool.key)}
						onClick={({ currentTarget }) => press(tool, currentTarget)}
						onPointerEnter={({ currentTarget }) => lightUp(tool, currentTarget)}
						onFocus={({ currentTarget }) => currentTarget.matches(":focus-visible") && lightUp(tool, currentTarget)}
					>
						<i className="house-tools-icon">
							<tool.Icon aria-hidden="true" />
						</i>
						<span aria-hidden="true">{tool.name}</span>
						{/* Without the hyphens, for those who say it out loud */}
						<b className="visually-hidden">{tool.name.replaceAll("\u00AD", "")}</b>
						<LetterKey>{tool.key}</LetterKey>
					</button>
				))}
			</div>
		</div>
	);
};

export default RoomTools;
