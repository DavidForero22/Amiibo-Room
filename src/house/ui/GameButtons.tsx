import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import type { GameControls, GameScore } from "../engine/input/game";
import { areSingleKeysOn } from "../state/singleKeys";

const JUMP_KEYS = ["ArrowUp", "w", " ", "Enter"];
const DUCK_KEYS = ["ArrowDown", "s"];

const isOneOf = (keys: readonly string[], key: string) => {
	if (key.length > 1 || key === " ") return keys.includes(key);
	return areSingleKeysOn() && keys.includes(key.toLowerCase());
};

/** What is on the page while at an arcade machine: what its screen says, and the controls while playing. */
const GameButtons: React.FC<{ game: GameControls }> = ({ game }) => {
	const { isPlaying, isAgain, scores } = useSyncExternalStore(game.watch, game.view);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") game.leave();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [game]);

	return isPlaying ? <Controls game={game} /> : <TitleScreen game={game} isAgain={isAgain} scores={scores} />;
};

const TitleScreen: React.FC<{ game: GameControls; isAgain: boolean; scores: readonly GameScore[] }> = ({ game, isAgain, scores }) => {
	const { t } = useTranslation();
	const play = useRef<HTMLButtonElement>(null);
	useEffect(() => play.current?.focus({ preventScroll: true }), []);

	return (
		// The machine's own screen shows all this: here it is for the keyboard and for screen readers
		<div className="visually-hidden">
			<button ref={play} type="button" onClick={game.start} onFocus={() => game.select("play")}>
				{t(isAgain ? "house.arcade.game.again" : "house.arcade.game.play")}
			</button>
			<LeaveButton game={game} />
			<table>
				<caption>{t("house.arcade.game.records")}</caption>
				<tbody>
					{scores.map(({ name, points }, i) => (
						<tr key={name ?? points}>
							<td>{i + 1}</td>
							<th scope="row">{t(name ?? "house.arcade.game.you")}</th>
							<td>{points}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

const LeaveButton: React.FC<{ game: GameControls }> = ({ game }) => {
	const { t } = useTranslation();
	return (
		<button type="button" onClick={game.leave} onFocus={() => game.select("leave")} onBlur={() => game.select(undefined)}>
			{t("house.ui.leaveGame")}
		</button>
	);
};

const Controls: React.FC<{ game: GameControls }> = ({ game }) => {
	const { t } = useTranslation();
	const jump = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		jump.current?.focus({ preventScroll: true });
		game.select(undefined);
		const controls = new AbortController();
		const { signal } = controls;
		const isDuck = ({ key }: KeyboardEvent) => isOneOf(DUCK_KEYS, key);
		window.addEventListener("keydown", (event) => {
			const { key, target } = event;
			// Those two press the button that has the focus
			const isButton = (key === " " || key === "Enter") && target instanceof HTMLButtonElement && target !== jump.current;
			if (isButton) return;
			const ducks = isDuck(event);
			if (!ducks && !isOneOf(JUMP_KEYS, key)) return;
			// On the way down: waiting for the key to come up would be late
			event.preventDefault();
			if (event.repeat) return;
			if (ducks) game.duck();
			else game.jump();
		}, { signal });
		window.addEventListener("keyup", (event) => isDuck(event) && game.rise(), { signal });
		window.addEventListener("blur", game.rise, { signal });
		return () => {
			controls.abort();
			game.rise();
		};
	}, [game]);

	return (
		<div className="house-pad">
			<button
				type="button"
				onPointerDown={(event) => {
					event.currentTarget.setPointerCapture(event.pointerId);
					game.duck();
				}}
				onPointerUp={game.rise}
				onPointerCancel={game.rise}
				// Screen readers click without a pointer
				onClick={(event) => {
					if (event.detail) return;
					game.duck();
					game.rise();
				}}
				onContextMenu={(event) => event.preventDefault()}
			>
				<Arrow isDown />
				{t("house.arcade.game.duck")}
			</button>
			<button
				ref={jump}
				type="button"
				onPointerDown={game.jump}
				onClick={(event) => event.detail === 0 && game.jump()}
				onContextMenu={(event) => event.preventDefault()}
			>
				<Arrow />
				{t("house.arcade.game.jump")}
			</button>
			<div className="visually-hidden">
				<LeaveButton game={game} />
			</div>
		</div>
	);
};

const Arrow: React.FC<{ isDown?: boolean }> = ({ isDown }) => (
	<svg viewBox="0 0 16 16" aria-hidden="true">
		<path d="M8 2 15 10H11V14H5V10H1Z" fill="currentColor" transform={isDown ? "rotate(180 8 8)" : undefined} />
	</svg>
);

export default GameButtons;
