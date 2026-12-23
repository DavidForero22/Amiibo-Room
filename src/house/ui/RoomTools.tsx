import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { IconType } from "react-icons";
import { IoGridOutline, IoPulseOutline, IoSettingsOutline, IoTrophyOutline, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import type { HouseEngine } from "../engine/HouseEngine";

interface Props {
	engine: HouseEngine;
	/** Outdoors there is nobody to tidy. */
	hasFigures: boolean;
	onAchievements: () => void;
	/** With the button, for the window to come out of it. */
	onOptions: (opener: HTMLElement) => void;
}

interface Tool {
	id: string;
	name: string;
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

/** What can be done to the whole room at once, the achievements and the options. */
const RoomTools: React.FC<Props> = ({ engine, hasFigures, onAchievements, onOptions }) => {
	const { t } = useTranslation();
	const [isMuted, setIsMuted] = useState(false);
	const [light, setLight] = useState<Light | null>(null);

	const toggleSound = () => {
		engine.setMuted(!isMuted);
		setIsMuted(!isMuted);
	};

	const tools: Tool[] = [
		...(hasFigures ? [{ id: "tidy", name: t("house.ui.tidy"), Icon: IoGridOutline, color: "#1f7a70", onClick: () => engine.tidy() }] : []),
		{ id: "shake", name: t("house.ui.shake"), Icon: IoPulseOutline, color: "#b93a2b", onClick: () => engine.shake() },
		{
			id: "sound", name: t("house.ui.sound"), Icon: isMuted ? IoVolumeMuteOutline : IoVolumeHighOutline, color: "#2f6aa3",
			onClick: toggleSound, isPressed: !isMuted,
		},
		{ id: "achievements", name: t("house.achievements.title"), Icon: IoTrophyOutline, color: "#99650f", onClick: onAchievements, opensDialog: true },
		{ id: "options", name: t("house.options.title"), Icon: IoSettingsOutline, color: "#6d4a9c", onClick: onOptions, opensDialog: true },
	];

	const lightUp = ({ id, color }: Tool, { offsetTop, offsetHeight }: HTMLElement) =>
		setLight((before) => ({
			tool: id, color, top: offsetTop, height: offsetHeight, isOn: true, slides: before?.isOn ?? false,
		}));
	const putOut = () => setLight((before) => before && { ...before, isOn: false });

	return (
		<div className="house-tools">
			<div onPointerLeave={putOut} onBlur={putOut}>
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
						data-lit={(light?.isOn && light.tool === tool.id) || undefined}
						aria-pressed={tool.isPressed}
						aria-haspopup={tool.opensDialog && "dialog"}
						onClick={({ currentTarget }) => tool.onClick(currentTarget)}
						onPointerEnter={({ currentTarget }) => lightUp(tool, currentTarget)}
						onFocus={({ currentTarget }) => currentTarget.matches(":focus-visible") && lightUp(tool, currentTarget)}
					>
						<tool.Icon aria-hidden="true" />
						<span>{tool.name}</span>
					</button>
				))}
			</div>
		</div>
	);
};

export default RoomTools;
