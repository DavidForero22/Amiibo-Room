import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { GameControls } from "../engine/input/game";

const PLAY_KEYS = [" ", "Enter", "ArrowUp"];

/** The button of a game being played, and the one to leave it. */
const GameButtons: React.FC<{ game: GameControls }> = ({ game }) => {
	const { t } = useTranslation();
	const play = useRef<HTMLButtonElement>(null);
	const leave = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		play.current?.focus({ preventScroll: true });
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") return game.leave();
			if (!PLAY_KEYS.includes(event.key) || event.target === leave.current) return;
			// On the way down: waiting for the key to come up would be late
			event.preventDefault();
			if (!event.repeat) game.press();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [game]);

	return (
		<div className="house-game">
			<button
				ref={play}
				type="button"
				className="house-go"
				onPointerDown={game.press}
				// Screen readers click without a pointer
				onClick={(event) => event.detail === 0 && game.press()}
				onContextMenu={(event) => event.preventDefault()}
			>
				<span>{t(game.label)}</span>
			</button>
			<button ref={leave} type="button" onClick={game.leave}>
				{t("house.ui.leaveGame")}
			</button>
		</div>
	);
};

export default GameButtons;
